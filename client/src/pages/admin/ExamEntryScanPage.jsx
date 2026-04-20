import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { Link } from 'react-router-dom';

import AlertMessage from '../../components/AlertMessage';
import EmptyState from '../../components/EmptyState';
import PageHeader from '../../components/PageHeader';
import StatusPill from '../../components/StatusPill';
import { useCamera } from '../../hooks/useCamera';
import classService from '../../services/classService';
import courseService from '../../services/courseService';
import examEntryService from '../../services/examEntryService';
import examService from '../../services/examService';
import localOcrService from '../../services/localOcrService';
import { buildProcessedScan, analyzeVideoFrame, isStableDetection } from '../../utils/imageProcessing';
import { extractFieldsFromText } from '../../utils/ocrParser';
import { formatDate, formatPercentage, getApiError, toSentenceCase } from '../../utils/formatters';

const scanStatuses = {
  idle: { label: 'Select exam context', tone: 'neutral' },
  'camera-ready': { label: 'Camera ready', tone: 'info' },
  'paper-detected': { label: 'Paper detected', tone: 'info' },
  'paper-stable': { label: 'Paper stable', tone: 'success' },
  'auto-capturing': { label: 'Auto-capturing', tone: 'warning' },
  'ocr-processing': { label: 'OCR processing', tone: 'warning' },
  'validation-passed': { label: 'Validation passed', tone: 'success' },
  'validation-failed': { label: 'Validation failed', tone: 'danger' },
  'duplicate-detected': { label: 'Duplicate detected', tone: 'warning' },
  'saved-successfully': { label: 'Saved successfully', tone: 'success' },
};

const ExamEntryScanPage = () => {
  const { videoRef, cameraState, cameraError, startCamera, stopCamera } = useCamera();
  const overlayRef = useRef(null);
  const lastDetectionRef = useRef(null);
  const stableCountRef = useRef(0);
  const scanLockRef = useRef(false);
  const scanBusyRef = useRef(false);

  const [classes, setClasses] = useState([]);
  const [courses, setCourses] = useState([]);
  const [exams, setExams] = useState([]);
  const [selectedClassId, setSelectedClassId] = useState('');
  const [selectedCourseId, setSelectedCourseId] = useState('');
  const [selectedExamId, setSelectedExamId] = useState('');
  const [loadingSetup, setLoadingSetup] = useState(true);
  const [setupError, setSetupError] = useState('');
  const [scanStatus, setScanStatus] = useState('idle');
  const [scanError, setScanError] = useState('');
  const [ocrProgress, setOcrProgress] = useState('');
  const [rawOcrText, setRawOcrText] = useState('');
  const [extractedFields, setExtractedFields] = useState({
    studentId: '',
    classValue: '',
    courseCode: '',
    marks: null,
  });
  const [validationErrors, setValidationErrors] = useState([]);
  const [duplicateDetected, setDuplicateDetected] = useState(false);
  const [saveMessage, setSaveMessage] = useState('');
  const [captureImages, setCaptureImages] = useState({ rawImage: '', processedImage: '' });
  const [serverResponse, setServerResponse] = useState(null);
  const [processingScan, setProcessingScan] = useState(false);
  const [scanCycle, setScanCycle] = useState(0);
  const [detection, setDetection] = useState({
    detected: false,
    overlayPoints: [],
    areaRatio: 0,
    dimensions: { width: 0, height: 0 },
  });

  const filteredCourses = useMemo(
    () => courses.filter((course) => !selectedClassId || String(course.classId?._id || course.classId) === String(selectedClassId)),
    [courses, selectedClassId]
  );

  const filteredExams = useMemo(
    () =>
      exams.filter((exam) => {
        const classMatches = !selectedClassId || String(exam.classId?._id || exam.classId) === String(selectedClassId);
        const courseMatches = !selectedCourseId || String(exam.courseId?._id || exam.courseId) === String(selectedCourseId);
        return classMatches && courseMatches;
      }),
    [exams, selectedClassId, selectedCourseId]
  );

  const selectedExam = useMemo(
    () => filteredExams.find((exam) => String(exam._id) === String(selectedExamId)) || null,
    [filteredExams, selectedExamId]
  );

  const activeStatus = scanStatuses[scanStatus] || scanStatuses.idle;

  const loadSetup = useCallback(async () => {
    setLoadingSetup(true);
    setSetupError('');

    try {
      const [classResponse, courseResponse, examResponse] = await Promise.all([
        classService.getClasses({ status: 'active' }),
        courseService.getCourses({ status: 'active' }),
        examService.getExams({ status: 'active' }),
      ]);

      setClasses(classResponse.classes);
      setCourses(courseResponse.courses);
      setExams(examResponse.exams);

      const nextClassId = classResponse.classes[0]?._id || '';
      const nextCourseId =
        courseResponse.courses.find((course) => String(course.classId?._id || course.classId) === String(nextClassId))?._id || '';
      const nextExamId =
        examResponse.exams.find(
          (exam) =>
            String(exam.classId?._id || exam.classId) === String(nextClassId) &&
            String(exam.courseId?._id || exam.courseId) === String(nextCourseId)
        )?._id || '';

      setSelectedClassId((current) => current || nextClassId);
      setSelectedCourseId((current) => current || nextCourseId);
      setSelectedExamId((current) => current || nextExamId);
    } catch (requestError) {
      setSetupError(getApiError(requestError));
    } finally {
      setLoadingSetup(false);
    }
  }, []);

  useEffect(() => {
    loadSetup();
  }, [loadSetup]);

  useEffect(() => {
    if (!selectedClassId || !selectedCourseId || !selectedExamId || cameraState !== 'idle') {
      return;
    }

    startCamera();
  }, [cameraState, selectedClassId, selectedCourseId, selectedExamId, startCamera]);

  useEffect(() => {
    if (!selectedClassId) {
      return;
    }

    if (!filteredCourses.find((course) => String(course._id) === String(selectedCourseId))) {
      setSelectedCourseId(filteredCourses[0]?._id || '');
    }
  }, [filteredCourses, selectedClassId, selectedCourseId]);

  useEffect(() => {
    if (!selectedCourseId) {
      return;
    }

    if (!filteredExams.find((exam) => String(exam._id) === String(selectedExamId))) {
      setSelectedExamId(filteredExams[0]?._id || '');
    }
  }, [filteredExams, selectedCourseId, selectedExamId]);

  const drawOverlay = useCallback(
    (currentDetection) => {
      const canvas = overlayRef.current;
      const videoElement = videoRef.current;

      if (!canvas || !videoElement) {
        return;
      }

      canvas.width = videoElement.clientWidth;
      canvas.height = videoElement.clientHeight;
      const context = canvas.getContext('2d');
      context.clearRect(0, 0, canvas.width, canvas.height);

      context.strokeStyle = 'rgba(255,255,255,0.85)';
      context.lineWidth = 2;
      context.setLineDash([10, 8]);
      context.strokeRect(canvas.width * 0.12, canvas.height * 0.14, canvas.width * 0.76, canvas.height * 0.72);
      context.setLineDash([]);

      if (!currentDetection?.detected || currentDetection.overlayPoints.length !== 4) {
        return;
      }

      const scaleX = canvas.width / Math.max(currentDetection.dimensions.width, 1);
      const scaleY = canvas.height / Math.max(currentDetection.dimensions.height, 1);

      context.beginPath();
      currentDetection.overlayPoints.forEach((point, index) => {
        const x = point.x * scaleX;
        const y = point.y * scaleY;

        if (index === 0) {
          context.moveTo(x, y);
        } else {
          context.lineTo(x, y);
        }
      });
      context.closePath();
      context.strokeStyle = currentDetection.detected ? '#10b981' : '#f59e0b';
      context.lineWidth = 3;
      context.stroke();
    },
    [videoRef]
  );

  useEffect(() => {
    drawOverlay(detection);
  }, [detection, drawOverlay]);

  const resetScanOutput = useCallback(() => {
    scanLockRef.current = false;
    scanBusyRef.current = false;
    lastDetectionRef.current = null;
    stableCountRef.current = 0;
    setProcessingScan(false);
    setRawOcrText('');
    setExtractedFields({
      studentId: '',
      classValue: '',
      courseCode: '',
      marks: null,
    });
    setValidationErrors([]);
    setDuplicateDetected(false);
    setSaveMessage('');
    setCaptureImages({ rawImage: '', processedImage: '' });
    setServerResponse(null);
    setOcrProgress('');
    setScanError('');
    setScanStatus(cameraState === 'ready' ? 'camera-ready' : 'idle');
    setScanCycle((current) => current + 1);
  }, [cameraState]);

  const processScan = useCallback(
    async (trigger = 'manual') => {
      if (!selectedClassId || !selectedCourseId || !selectedExamId) {
        setScanError('Select class, course, and exam before scanning.');
        return;
      }

      if (!videoRef.current?.videoWidth || !videoRef.current?.videoHeight) {
        setScanError('Camera is not ready yet.');
        return;
      }

      if (processingScan) {
        return;
      }

      scanBusyRef.current = true;
      scanLockRef.current = true;
      setProcessingScan(true);
      setScanError('');
      setValidationErrors([]);
      setDuplicateDetected(false);
      setSaveMessage('');
      setServerResponse(null);
      setScanStatus(trigger === 'auto' ? 'auto-capturing' : 'ocr-processing');

      try {
        const processedCapture = await buildProcessedScan(videoRef.current);
        setCaptureImages({
          rawImage: processedCapture.rawImage,
          processedImage: processedCapture.processedImage,
        });
        setDetection(processedCapture);
        setScanStatus('ocr-processing');

        const ocrResult = await localOcrService.runLocalOcr(processedCapture.processedImage, (message) => {
          const nextProgress = message.status
            ? `${message.status}${message.progress ? ` ${Math.round(message.progress * 100)}%` : ''}`
            : 'Processing OCR';
          setOcrProgress(nextProgress);
        });

        const parsedFields = extractFieldsFromText(ocrResult.rawText);
        setRawOcrText(ocrResult.rawText);
        setExtractedFields(parsedFields);

        const response = await examEntryService.scanExamPaper({
          classId: selectedClassId,
          courseId: selectedCourseId,
          examId: selectedExamId,
          capturedImage: processedCapture.rawImage,
          processedImage: processedCapture.processedImage,
          rawOcrText: ocrResult.rawText,
          extractedData: parsedFields,
          ocrConfidence: ocrResult.confidence,
        });

        setServerResponse(response);
        setRawOcrText(response.rawOcrText || ocrResult.rawText);
        setExtractedFields(response.extractedData || parsedFields);
        setValidationErrors(response.validation?.errors || []);
        setDuplicateDetected(response.duplicateDetected || false);
        setSaveMessage(response.message || '');

        if (response.saved) {
          setScanStatus('saved-successfully');
        } else if (response.duplicateDetected) {
          setScanStatus('duplicate-detected');
        } else {
          setScanStatus(response.validation?.passed ? 'validation-passed' : 'validation-failed');
        }
      } catch (requestError) {
        setScanError(getApiError(requestError));
        setScanStatus('validation-failed');
      } finally {
        scanBusyRef.current = false;
        setProcessingScan(false);
      }
    },
    [processingScan, selectedClassId, selectedCourseId, selectedExamId, videoRef]
  );

  useEffect(() => {
    if (cameraState !== 'ready' || !selectedClassId || !selectedCourseId || !selectedExamId || scanLockRef.current) {
      if (cameraState === 'ready' && !scanBusyRef.current && !scanLockRef.current) {
        setScanStatus('camera-ready');
      }
      return undefined;
    }

    const intervalId = window.setInterval(async () => {
      if (scanBusyRef.current || scanLockRef.current) {
        return;
      }

      try {
        const nextDetection = await analyzeVideoFrame(videoRef.current);
        setDetection(nextDetection);

        if (!nextDetection.detected) {
          stableCountRef.current = 0;
          lastDetectionRef.current = null;
          setScanStatus('camera-ready');
          return;
        }

        setScanStatus('paper-detected');

        if (lastDetectionRef.current && isStableDetection(nextDetection, lastDetectionRef.current)) {
          stableCountRef.current += 1;
        } else {
          stableCountRef.current = 1;
        }

        lastDetectionRef.current = nextDetection;

        if (stableCountRef.current >= 3) {
          setScanStatus('paper-stable');
          window.clearInterval(intervalId);
          processScan('auto');
        }
      } catch (requestError) {
        setScanError(getApiError(requestError));
      }
    }, 1200);

    return () => {
      window.clearInterval(intervalId);
    };
  }, [cameraState, processScan, scanCycle, selectedClassId, selectedCourseId, selectedExamId, videoRef]);

  if (loadingSetup) {
    return <div className="panel p-8 text-sm text-stone-600">Loading OCR exam-entry setup...</div>;
  }

  if (!loadingSetup && (!classes.length || !courses.length || !exams.length)) {
    return (
      <div className="section-band">
        <PageHeader
          eyebrow="Exam Entry OCR Scan"
          title="OCR Scan Setup Missing"
          description="Create active classes, courses, and exams before using the scan page."
        />
        <AlertMessage tone="danger">{setupError}</AlertMessage>
        <EmptyState
          title="Academic setup is incomplete"
          description="The OCR workflow needs at least one active class, course, and exam before it can validate and save results."
          action={
            <div className="flex flex-wrap justify-center gap-3">
              <Link to="/admin/classes" className="secondary-button">
                Manage Classes
              </Link>
              <Link to="/admin/courses" className="secondary-button">
                Manage Courses
              </Link>
              <Link to="/admin/exams" className="secondary-button">
                Manage Exams
              </Link>
            </div>
          }
        />
      </div>
    );
  }

  return (
    <div className="section-band">
      <PageHeader
        eyebrow="Exam Entry OCR Scan"
        title="Scan and Validate Exam Result Entry"
        description="Select the academic context, let the system detect a stable paper, run local OCR on the processed image, and save only fully validated results."
      />

      <AlertMessage tone="danger">{setupError || scanError || cameraError}</AlertMessage>

      <section className="panel p-6 space-y-5">
        <div className="grid gap-4 xl:grid-cols-[repeat(3,minmax(0,1fr))_minmax(0,1.2fr)]">
          <div>
            <label htmlFor="classId" className="field-label">
              Class
            </label>
            <select
              id="classId"
              className="field-input"
              value={selectedClassId}
              onChange={(event) => {
                setSelectedClassId(event.target.value);
                resetScanOutput();
              }}
            >
              {classes.map((classItem) => (
                <option key={classItem._id} value={classItem._id}>
                  {classItem.className} ({classItem.classCode})
                </option>
              ))}
            </select>
          </div>

          <div>
            <label htmlFor="courseId" className="field-label">
              Course
            </label>
            <select
              id="courseId"
              className="field-input"
              value={selectedCourseId}
              onChange={(event) => {
                setSelectedCourseId(event.target.value);
                resetScanOutput();
              }}
            >
              {filteredCourses.map((course) => (
                <option key={course._id} value={course._id}>
                  {course.courseTitle} ({course.courseCode})
                </option>
              ))}
            </select>
          </div>

          <div>
            <label htmlFor="examId" className="field-label">
              Exam
            </label>
            <select
              id="examId"
              className="field-input"
              value={selectedExamId}
              onChange={(event) => {
                setSelectedExamId(event.target.value);
                resetScanOutput();
              }}
            >
              {filteredExams.map((exam) => (
                <option key={exam._id} value={exam._id}>
                  {exam.examTitle} ({exam.examCode})
                </option>
              ))}
            </select>
          </div>

          <div className="rounded-md border border-stone-200 bg-stone-50 px-5 py-4">
            <p className="text-sm font-medium text-stone-500">Selected Exam Summary</p>
            {selectedExam ? (
              <div className="mt-3 space-y-1 text-sm text-stone-700">
                <p className="font-semibold text-stone-900">{selectedExam.examTitle}</p>
                <p>
                  {selectedExam.examCode} • {selectedExam.examType}
                </p>
                <p>
                  Pass mark {selectedExam.passMark}/{selectedExam.totalMarks}
                </p>
                <p>{formatDate(selectedExam.examDate)}</p>
              </div>
            ) : (
              <p className="mt-3 text-sm text-stone-600">Select an exam to see its summary.</p>
            )}
          </div>
        </div>
      </section>

      <section className="grid gap-6 xl:grid-cols-[minmax(0,1.2fr)_minmax(0,0.8fr)]">
        <div className="space-y-6">
          <section className="panel p-6">
            <div className="flex flex-wrap items-center justify-between gap-4">
              <div>
                <h2 className="text-lg font-semibold text-stone-900">Live Camera Preview</h2>
                <p className="mt-2 text-sm text-stone-600">The system watches for a clear, stable paper before it auto-captures.</p>
              </div>
              <StatusPill tone={activeStatus.tone}>{activeStatus.label}</StatusPill>
            </div>

            <div className="mt-5 overflow-hidden rounded-lg border border-stone-200 bg-stone-950">
              <div className="relative aspect-video">
                <video ref={videoRef} className="h-full w-full object-cover" autoPlay muted playsInline />
                <canvas ref={overlayRef} className="pointer-events-none absolute inset-0 h-full w-full" />
              </div>
            </div>

            <div className="mt-5 flex flex-wrap gap-3">
              <button type="button" className="primary-button" onClick={startCamera}>
                Start Camera
              </button>
              <button type="button" className="secondary-button" onClick={stopCamera}>
                Stop Camera
              </button>
              <button type="button" className="secondary-button" onClick={() => processScan('manual')} disabled={processingScan}>
                Manual Capture
              </button>
              <button type="button" className="secondary-button" onClick={resetScanOutput}>
                Retry Scan
              </button>
              <button type="button" className="secondary-button" onClick={resetScanOutput}>
                Reset for Next Paper
              </button>
            </div>

            <div className="mt-5 grid gap-4 md:grid-cols-2">
              <div className="rounded-md bg-stone-50 px-4 py-4 ring-1 ring-stone-200">
                <p className="text-sm font-medium text-stone-500">Detection Status</p>
                <p className="mt-2 text-stone-900">
                  {detection.detected
                    ? `Paper found with ${(detection.areaRatio * 100).toFixed(1)}% frame coverage.`
                    : 'Waiting for a paper inside the guide frame.'}
                </p>
              </div>
              <div className="rounded-md bg-stone-50 px-4 py-4 ring-1 ring-stone-200">
                <p className="text-sm font-medium text-stone-500">OCR Progress</p>
                <p className="mt-2 text-stone-900">{ocrProgress || 'Idle'}</p>
              </div>
            </div>
          </section>

          <section className="grid gap-6 md:grid-cols-2">
            <div className="panel p-6">
              <h2 className="text-lg font-semibold text-stone-900">Original Capture</h2>
              {captureImages.rawImage ? (
                <img src={captureImages.rawImage} alt="Original capture" className="mt-5 w-full rounded-md ring-1 ring-stone-200" />
              ) : (
                <p className="mt-5 text-sm text-stone-600">No capture has been processed yet.</p>
              )}
            </div>
            <div className="panel p-6">
              <h2 className="text-lg font-semibold text-stone-900">Processed OCR Image</h2>
              {captureImages.processedImage ? (
                <img src={captureImages.processedImage} alt="Processed OCR capture" className="mt-5 w-full rounded-md ring-1 ring-stone-200" />
              ) : (
                <p className="mt-5 text-sm text-stone-600">The thresholded scan image will appear here after capture.</p>
              )}
            </div>
          </section>
        </div>

        <div className="space-y-6">
          <section className="panel p-6">
            <h2 className="text-lg font-semibold text-stone-900">Extracted Fields</h2>
            <div className="mt-5 grid gap-4">
              <div className="rounded-md bg-stone-50 px-4 py-4 ring-1 ring-stone-200">
                <p className="text-sm font-medium text-stone-500">Student ID</p>
                <p className="mt-2 text-stone-900">{extractedFields.studentId || 'Not detected'}</p>
              </div>
              <div className="rounded-md bg-stone-50 px-4 py-4 ring-1 ring-stone-200">
                <p className="text-sm font-medium text-stone-500">Class</p>
                <p className="mt-2 text-stone-900">{extractedFields.classValue || 'Not detected'}</p>
              </div>
              <div className="rounded-md bg-stone-50 px-4 py-4 ring-1 ring-stone-200">
                <p className="text-sm font-medium text-stone-500">Course Code</p>
                <p className="mt-2 text-stone-900">{extractedFields.courseCode || 'Not detected'}</p>
              </div>
              <div className="rounded-md bg-stone-50 px-4 py-4 ring-1 ring-stone-200">
                <p className="text-sm font-medium text-stone-500">Marks</p>
                <p className="mt-2 text-stone-900">{extractedFields.marks ?? 'Not detected'}</p>
              </div>
            </div>
          </section>

          <section className="panel p-6">
            <h2 className="text-lg font-semibold text-stone-900">Validation and Save Status</h2>
            <div className="mt-5 space-y-4">
              <div className="rounded-md bg-stone-50 px-4 py-4 ring-1 ring-stone-200">
                <p className="text-sm font-medium text-stone-500">OCR Confidence</p>
                <p className="mt-2 text-stone-900">{formatPercentage(serverResponse?.ocrConfidence)}</p>
              </div>

              <div className="rounded-md bg-stone-50 px-4 py-4 ring-1 ring-stone-200">
                <p className="text-sm font-medium text-stone-500">Duplicate Check</p>
                <p className="mt-2 text-stone-900">
                  {duplicateDetected ? 'This result has already been saved for this student in the selected exam.' : 'No duplicate detected.'}
                </p>
              </div>

              <div className="rounded-md bg-stone-50 px-4 py-4 ring-1 ring-stone-200">
                <p className="text-sm font-medium text-stone-500">Final Save Status</p>
                <p className="mt-2 text-stone-900">{saveMessage || 'Waiting for scan result.'}</p>
              </div>

              {validationErrors.length ? (
                <div className="rounded-md bg-rose-50 px-4 py-4 ring-1 ring-rose-200">
                  <p className="text-sm font-medium text-rose-700">Rejection Reasons</p>
                  <ul className="mt-3 space-y-2 text-sm text-rose-700">
                    {validationErrors.map((error) => (
                      <li key={error}>- {error}</li>
                    ))}
                  </ul>
                </div>
              ) : null}
            </div>
          </section>

          <section className="panel p-6">
            <h2 className="text-lg font-semibold text-stone-900">Raw OCR Text</h2>
            <pre className="mt-5 max-h-[340px] overflow-auto whitespace-pre-wrap rounded-md bg-stone-950 px-4 py-4 text-sm text-stone-100">
              {rawOcrText || 'No OCR text available yet.'}
            </pre>
          </section>

          {serverResponse?.saved && serverResponse?.result ? (
            <section className="panel p-6">
              <div className="flex flex-wrap items-center justify-between gap-4">
                <div>
                  <h2 className="text-lg font-semibold text-stone-900">Saved Result</h2>
                  <p className="mt-2 text-sm text-stone-600">
                    Validation passed and the result was stored successfully for the selected exam.
                  </p>
                </div>
                <StatusPill status="saved">Saved</StatusPill>
              </div>
              <div className="mt-5 grid gap-4 md:grid-cols-2">
                <div className="rounded-md bg-stone-50 px-4 py-4 ring-1 ring-stone-200">
                  <p className="text-sm font-medium text-stone-500">Marks</p>
                  <p className="mt-2 text-2xl font-semibold text-stone-900">
                    {serverResponse.result.marks}/{selectedExam?.totalMarks}
                  </p>
                </div>
                <div className="rounded-md bg-stone-50 px-4 py-4 ring-1 ring-stone-200">
                  <p className="text-sm font-medium text-stone-500">Status</p>
                  <p className="mt-2 text-2xl font-semibold text-stone-900">{toSentenceCase(serverResponse.result.status)}</p>
                </div>
              </div>
              <Link to={`/results/${serverResponse.result._id}`} className="primary-button mt-5">
                Open Saved Result
              </Link>
            </section>
          ) : null}
        </div>
      </section>
    </div>
  );
};

export default ExamEntryScanPage;
