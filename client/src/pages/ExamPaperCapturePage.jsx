import { useEffect, useMemo, useState } from 'react';
import { Link } from 'react-router-dom';

import EmptyState from '../components/EmptyState';
import StatusPill from '../components/StatusPill';
import { useCamera } from '../hooks/useCamera';
import adminService from '../services/adminService';
import { formatDateTime, getApiError } from '../utils/formatters';

const statusConfig = {
  ready: { label: 'Camera Ready', tone: 'info' },
  captured: { label: 'Paper Captured', tone: 'success' },
  processing: { label: 'Processing...', tone: 'warning' },
  completed: { label: 'Result Generated', tone: 'success' },
  failed: { label: 'Failed to Process', tone: 'danger' },
  requesting: { label: 'Requesting Camera Access', tone: 'warning' },
};

const guidanceItems = [
  'Place the exam paper fully inside the frame.',
  'Use bright lighting and avoid shadows on the page.',
  'Keep the paper flat to prevent blur and distortion.',
  'Capture only one answer sheet at a time.',
  'Use this camera for document capture only, never for face capture.',
];

const ExamPaperCapturePage = () => {
  const { videoRef, cameraState, cameraError, startCamera, captureFrame } = useCamera();
  const [students, setStudents] = useState([]);
  const [selectedStudentId, setSelectedStudentId] = useState('');
  const [examTitle, setExamTitle] = useState('');
  const [capturedImage, setCapturedImage] = useState('');
  const [captureRecord, setCaptureRecord] = useState(null);
  const [resultRecord, setResultRecord] = useState(null);
  const [status, setStatus] = useState('requesting');
  const [error, setError] = useState('');
  const [loadingStudents, setLoadingStudents] = useState(true);
  const [loadingCapture, setLoadingCapture] = useState(false);
  const [loadingProcess, setLoadingProcess] = useState(false);

  useEffect(() => {
    startCamera();
  }, [startCamera]);

  useEffect(() => {
    const loadStudents = async () => {
      setLoadingStudents(true);

      try {
        const response = await adminService.getStudents();
        setStudents(response.students);
        if (response.students.length > 0) {
          setSelectedStudentId(response.students[0]._id);
        }
      } catch (requestError) {
        setError(getApiError(requestError));
        setStatus('failed');
      } finally {
        setLoadingStudents(false);
      }
    };

    loadStudents();
  }, []);

  useEffect(() => {
    if (cameraState === 'ready' && !captureRecord && !capturedImage && !loadingProcess) {
      setStatus('ready');
    }

    if (cameraState === 'error') {
      setStatus('failed');
      setError(cameraError);
    }
  }, [cameraError, cameraState, captureRecord, capturedImage, loadingProcess]);

  const activeStatus = useMemo(() => statusConfig[status] || statusConfig.ready, [status]);
  const selectedStudent = students.find((student) => student._id === selectedStudentId) || null;

  const handleStudentChange = (event) => {
    setSelectedStudentId(event.target.value);
    setCapturedImage('');
    setCaptureRecord(null);
    setResultRecord(null);
    setError('');
    setStatus(cameraState === 'ready' ? 'ready' : 'requesting');
  };

  const handleCapture = async () => {
    if (!selectedStudentId) {
      setStatus('failed');
      setError('Select the student record before capturing the exam paper.');
      return;
    }

    if (!examTitle.trim()) {
      setStatus('failed');
      setError('Enter the exam title before capturing the answer sheet.');
      return;
    }

    const frame = captureFrame();

    if (!frame) {
      setStatus('failed');
      setError('The camera is not ready yet. Please wait for the live preview.');
      return;
    }

    setCapturedImage(frame);
    setResultRecord(null);
    setError('');
    setLoadingCapture(true);

    try {
      const response = await adminService.captureExamPaper({
        examTitle: examTitle.trim(),
        capturedImage: frame,
        userId: selectedStudentId,
      });

      setCaptureRecord(response.capture);
      setStatus('captured');
    } catch (requestError) {
      setStatus('failed');
      setError(getApiError(requestError));
    } finally {
      setLoadingCapture(false);
    }
  };

  const handleRetake = () => {
    setCapturedImage('');
    setCaptureRecord(null);
    setResultRecord(null);
    setError('');
    setStatus(cameraState === 'ready' ? 'ready' : 'requesting');
  };

  const handleProcess = async () => {
    if (!captureRecord?._id) {
      setStatus('failed');
      setError('Capture the exam paper first before starting result processing.');
      return;
    }

    setStatus('processing');
    setError('');
    setLoadingProcess(true);

    try {
      const response = await adminService.processExamPaper(captureRecord._id);
      setResultRecord(response.result);
      setCaptureRecord(response.capture);
      setStatus('completed');
    } catch (requestError) {
      setStatus('failed');
      setError(getApiError(requestError));
    } finally {
      setLoadingProcess(false);
    }
  };

  return (
    <div className="space-y-8">
      {loadingStudents ? <div className="panel p-6 text-sm text-stone-600">Loading student records...</div> : null}

      {!loadingStudents && students.length === 0 ? (
        <EmptyState
          title="No students available"
          description="Register a student first, then return here to capture that student's exam paper with the AI camera."
          action={
            <Link to="/register" className="primary-button">
              Register Student
            </Link>
          }
        />
      ) : null}

      {!loadingStudents && students.length > 0 ? (
        <section className="panel overflow-hidden">
          <div className="border-b border-stone-200 bg-stone-50 px-6 py-6">
            <p className="text-xs font-semibold uppercase tracking-[0.18em] text-brand-700">Admin AI Camera Result Processing</p>
            <h3 className="mt-2 text-2xl font-semibold text-stone-900">Capture the student exam paper and publish the result</h3>
            <p className="mt-2 max-w-3xl text-sm text-stone-600">
              Select the student, place the exam paper clearly in front of the AI camera, and process the result against that student's saved data.
            </p>
          </div>

          <div className="grid gap-6 px-6 py-6 xl:grid-cols-[minmax(0,1.4fr)_minmax(340px,0.85fr)]">
            <section className="space-y-5">
              <div>
                <label htmlFor="studentId" className="field-label">
                  Student Record
                </label>
                <select
                  id="studentId"
                  name="studentId"
                  className="field-input"
                  value={selectedStudentId}
                  onChange={handleStudentChange}
                >
                  {students.map((student) => (
                    <option key={student._id} value={student._id}>
                      {student.fullName} ({student.studentId})
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label htmlFor="examTitle" className="field-label">
                  Exam Title
                </label>
                <input
                  id="examTitle"
                  name="examTitle"
                  type="text"
                  className="field-input"
                  placeholder="Example: Mathematics Midterm"
                  value={examTitle}
                  onChange={(event) => setExamTitle(event.target.value)}
                  required
                />
              </div>

              {selectedStudent ? (
                <div className="grid gap-4 sm:grid-cols-3">
                  <div className="rounded-md bg-stone-50 px-4 py-4 ring-1 ring-stone-200">
                    <p className="text-sm font-medium text-stone-500">Student Name</p>
                    <p className="mt-2 text-sm font-semibold text-stone-900">{selectedStudent.fullName}</p>
                  </div>
                  <div className="rounded-md bg-stone-50 px-4 py-4 ring-1 ring-stone-200">
                    <p className="text-sm font-medium text-stone-500">Student ID</p>
                    <p className="mt-2 text-sm font-semibold text-stone-900">{selectedStudent.studentId}</p>
                  </div>
                  <div className="rounded-md bg-stone-50 px-4 py-4 ring-1 ring-stone-200">
                    <p className="text-sm font-medium text-stone-500">Class / Department</p>
                    <p className="mt-2 text-sm font-semibold text-stone-900">{selectedStudent.className || 'Not provided'}</p>
                  </div>
                </div>
              ) : null}

              <div className="panel overflow-hidden">
                <div className="relative aspect-video bg-stone-950">
                  <video ref={videoRef} className="h-full w-full object-cover" autoPlay muted playsInline />
                  <div className="pointer-events-none absolute inset-0 flex items-center justify-center">
                    <div className="h-[68%] w-[82%] rounded-lg border-2 border-dashed border-white/80" />
                  </div>
                  <div className="absolute bottom-4 left-4 rounded-md bg-stone-950/70 px-3 py-2 text-xs font-medium text-white">
                    Keep the paper inside the frame
                  </div>
                </div>
              </div>

              <div className="flex flex-wrap gap-3">
                <button type="button" className="primary-button" onClick={handleCapture} disabled={loadingCapture || loadingProcess}>
                  {loadingCapture ? 'Capturing...' : 'Capture Student Exam Paper'}
                </button>
                <button type="button" className="secondary-button" onClick={handleRetake} disabled={loadingCapture || loadingProcess}>
                  Retake
                </button>
                <button
                  type="button"
                  className="secondary-button"
                  onClick={handleProcess}
                  disabled={!captureRecord?._id || loadingCapture || loadingProcess}
                >
                  {loadingProcess ? 'Processing Result...' : 'Process Result'}
                </button>
              </div>

              {capturedImage ? (
                <div className="panel overflow-hidden">
                  <div className="border-b border-stone-200 px-5 py-4">
                    <h4 className="text-lg font-semibold text-stone-900">Captured Paper Preview</h4>
                  </div>
                  <div className="grid gap-4 px-5 py-5 lg:grid-cols-[minmax(0,1fr)_280px]">
                    <img src={capturedImage} alt="Captured exam paper preview" className="w-full rounded-md object-cover ring-1 ring-stone-200" />
                    <div className="space-y-3 text-sm text-stone-600">
                      <div className="rounded-md bg-stone-50 px-4 py-4 ring-1 ring-stone-200">
                        <p className="font-medium text-stone-900">Capture status</p>
                        <p className="mt-2">The paper image has been previewed and uploaded to the admin AI processing workflow.</p>
                      </div>
                      {captureRecord ? (
                        <div className="rounded-md bg-stone-50 px-4 py-4 ring-1 ring-stone-200">
                          <p className="font-medium text-stone-900">Saved capture</p>
                          <p className="mt-2">Capture ID: {captureRecord._id}</p>
                          <p className="mt-2">Created: {formatDateTime(captureRecord.createdAt)}</p>
                        </div>
                      ) : null}
                    </div>
                  </div>
                </div>
              ) : (
                <EmptyState
                  title="No paper captured yet"
                  description="Select the student, start the AI camera, and capture the answer sheet to generate a result."
                />
              )}
            </section>

            <section className="space-y-5">
              <div className="panel p-5">
                <div className="flex items-center justify-between gap-3">
                  <h4 className="text-lg font-semibold text-stone-900">Processing Status</h4>
                  <StatusPill tone={activeStatus.tone}>{activeStatus.label}</StatusPill>
                </div>
                <div className="mt-5 space-y-3 text-sm text-stone-600">
                  <div className="rounded-md bg-stone-50 px-4 py-4 ring-1 ring-stone-200">
                    <p className="font-medium text-stone-900">Camera status</p>
                    <p className="mt-2">
                      {cameraState === 'ready'
                        ? 'AI camera ready for student paper capture.'
                        : cameraState === 'requesting'
                          ? 'Requesting access to the document camera.'
                          : cameraState === 'error'
                            ? 'Camera access failed. Allow permission and retry.'
                            : 'Preparing camera.'}
                    </p>
                  </div>

                  {error ? (
                    <div className="rounded-md bg-rose-50 px-4 py-4 text-rose-700 ring-1 ring-rose-200">{error}</div>
                  ) : null}

                  <button type="button" className="secondary-button w-full" onClick={startCamera}>
                    Restart Camera
                  </button>
                </div>
              </div>

              <div className="panel p-5">
                <h4 className="text-lg font-semibold text-stone-900">Document Capture Guidance</h4>
                <ul className="mt-4 space-y-3 text-sm text-stone-600">
                  {guidanceItems.map((item) => (
                    <li key={item} className="flex gap-3">
                      <span className="mt-2 h-2 w-2 flex-none rounded-full bg-emerald-500" />
                      <span>{item}</span>
                    </li>
                  ))}
                </ul>
              </div>

              {resultRecord ? (
                <div className="panel p-5">
                  <div className="flex items-start justify-between gap-4">
                    <div>
                      <h4 className="text-lg font-semibold text-stone-900">Result Summary</h4>
                      <p className="mt-2 text-sm text-stone-600">
                        The generated result has been stored for {selectedStudent?.fullName || 'the selected student'}.
                      </p>
                    </div>
                    <StatusPill tone={resultRecord.status === 'Pass' ? 'success' : 'danger'}>{resultRecord.status}</StatusPill>
                  </div>

                  <div className="mt-5 grid gap-4 sm:grid-cols-2">
                    <div className="rounded-md bg-stone-50 px-4 py-4 ring-1 ring-stone-200">
                      <p className="text-sm font-medium text-stone-500">Score</p>
                      <p className="mt-2 text-2xl font-semibold text-stone-900">{resultRecord.score}/100</p>
                    </div>
                    <div className="rounded-md bg-stone-50 px-4 py-4 ring-1 ring-stone-200">
                      <p className="text-sm font-medium text-stone-500">Grade</p>
                      <p className="mt-2 text-2xl font-semibold text-stone-900">{resultRecord.grade}</p>
                    </div>
                  </div>

                  <p className="mt-4 text-sm text-stone-600">{resultRecord.remarks}</p>

                  <Link to={`/results/${resultRecord._id}`} className="primary-button mt-5 w-full">
                    View Published Result
                  </Link>
                </div>
              ) : null}
            </section>
          </div>
        </section>
      ) : null}
    </div>
  );
};

export default ExamPaperCapturePage;
