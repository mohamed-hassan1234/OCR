const AcademicClass = require('../models/Class');
const Course = require('../models/Course');
const Exam = require('../models/Exam');
const ExamCapture = require('../models/ExamCapture');
const Result = require('../models/Result');
const User = require('../models/User');
const { logAuditEvent } = require('./auditService');
const { validateExamEntry } = require('./examEntryValidationService');
const { extractFieldsFromOcr } = require('./ocrExtractionService');
const {
  calculateResultOutcome,
  buildStudentSnapshot,
  buildClassSnapshot,
  buildCourseSnapshot,
  buildExamSnapshot,
} = require('./resultComputationService');

const processExamEntryScan = async ({
  classId,
  courseId,
  examId,
  capturedImage,
  processedImage,
  rawOcrText,
  extractedData,
  ocrConfidence,
  adminUser,
}) => {
  if (!classId || !courseId || !examId || !capturedImage) {
    throw new Error('Class, course, exam, and captured image are required.');
  }

  const capture = await ExamCapture.create({
    classId,
    courseId,
    examId,
    capturedImage,
    processedImage: processedImage || capturedImage,
    rawOcrText: rawOcrText || '',
    extractedData: extractedData || {},
    ocrConfidence: Number(ocrConfidence || 0),
    validationStatus: 'pending',
    duplicateStatus: 'pending',
    captureStatus: 'processing',
    capturedByAdminId: adminUser._id,
  });

  const [academicClass, course, exam, parsedOcr] = await Promise.all([
    AcademicClass.findById(classId),
    Course.findById(courseId),
    Exam.findById(examId),
    Promise.resolve(extractFieldsFromOcr({ rawOcrText, extractedData })),
  ]);

  const student = parsedOcr.extractedData.studentId
    ? await User.findOne({
        studentId: parsedOcr.extractedData.studentId,
        role: 'student',
      }).populate('classId', 'className classCode department academicYear semester status')
    : null;

  const existingResult = student
    ? await Result.findOne({
        userId: student._id,
        examId,
      })
    : null;

  const validation = validateExamEntry({
    academicClass,
    course,
    exam,
    student,
    extractedData: parsedOcr.extractedData,
    ocrConfidence: Number(ocrConfidence || 0),
    existingResult,
  });

  capture.rawOcrText = parsedOcr.rawOcrText;
  capture.extractedData = parsedOcr.extractedData;
  capture.ocrConfidence = Number(ocrConfidence || 0);
  capture.validationStatus = validation.validationStatus;
  capture.validationErrors = validation.validationErrors;
  capture.duplicateStatus = validation.duplicateDetected ? 'duplicate' : 'unique';

  if (!validation.isValid || !academicClass || !course || !exam || !student) {
    capture.captureStatus = 'rejected';
    await capture.save();

    await logAuditEvent({
      userId: adminUser._id,
      action: 'exam-entry-scan',
      status: 'failure',
      details: `Rejected OCR scan for exam ${examId}`,
      metadata: {
        captureId: capture._id,
        classId,
        courseId,
        examId,
        studentId: parsedOcr.extractedData.studentId || '',
        validationErrors: validation.validationErrors,
      },
    });

    return {
      saved: false,
      message: validation.primaryReason || 'Validation failed.',
      capture,
      result: null,
      validation: {
        passed: false,
        errors: validation.validationErrors,
        status: validation.validationStatus,
      },
      duplicateDetected: validation.duplicateDetected,
      extractedData: parsedOcr.extractedData,
      rawOcrText: parsedOcr.rawOcrText,
      ocrConfidence: Number(ocrConfidence || 0),
      entities: {
        class: academicClass,
        course,
        exam,
        student,
      },
    };
  }

  const computedResult = calculateResultOutcome({
    marks: validation.normalizedMarks,
    totalMarks: exam.totalMarks,
    passMark: exam.passMark,
  });

  try {
    const result = await Result.create({
      userId: student._id,
      classId: academicClass._id,
      courseId: course._id,
      examId: exam._id,
      studentSnapshot: buildStudentSnapshot(student),
      classSnapshot: buildClassSnapshot(academicClass),
      courseSnapshot: buildCourseSnapshot(course),
      examSnapshot: buildExamSnapshot(exam),
      marks: computedResult.marks,
      percentage: computedResult.percentage,
      grade: computedResult.grade,
      status: computedResult.status,
      sourceCaptureId: capture._id,
      sourceImage: processedImage || capturedImage,
      extractedData: parsedOcr.extractedData,
      ocrConfidence: Number(ocrConfidence || 0),
      processedByAdminId: adminUser._id,
      remarks: 'Saved from validated OCR exam entry scan.',
    });

    capture.validationStatus = 'passed';
    capture.captureStatus = 'saved';
    capture.validationErrors = [];
    capture.duplicateStatus = 'unique';
    await capture.save();

    await logAuditEvent({
      userId: adminUser._id,
      action: 'exam-entry-scan',
      status: 'success',
      details: `Saved OCR result for ${student.studentId} in exam ${exam.examCode}`,
      metadata: {
        captureId: capture._id,
        resultId: result._id,
        studentId: student.studentId,
        classCode: academicClass.classCode,
        courseCode: course.courseCode,
        examCode: exam.examCode,
        marks: computedResult.marks,
      },
    });

    return {
      saved: true,
      message: 'Saved successfully',
      capture,
      result,
      validation: {
        passed: true,
        errors: [],
        status: 'passed',
      },
      duplicateDetected: false,
      extractedData: parsedOcr.extractedData,
      rawOcrText: parsedOcr.rawOcrText,
      ocrConfidence: Number(ocrConfidence || 0),
      entities: {
        class: academicClass,
        course,
        exam,
        student,
      },
    };
  } catch (error) {
    if (error.code === 11000) {
      capture.validationStatus = 'failed';
      capture.captureStatus = 'rejected';
      capture.duplicateStatus = 'duplicate';
      capture.validationErrors = ['This result has already been saved for this student in the selected exam.'];
      await capture.save();

      return {
        saved: false,
        message: 'This result has already been saved for this student in the selected exam.',
        capture,
        result: null,
        validation: {
          passed: false,
          errors: capture.validationErrors,
          status: 'failed',
        },
        duplicateDetected: true,
        extractedData: parsedOcr.extractedData,
        rawOcrText: parsedOcr.rawOcrText,
        ocrConfidence: Number(ocrConfidence || 0),
        entities: {
          class: academicClass,
          course,
          exam,
          student,
        },
      };
    }

    throw error;
  }
};

module.exports = {
  processExamEntryScan,
};
