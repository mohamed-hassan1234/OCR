const AuditLog = require('../models/AuditLog');
const AcademicClass = require('../models/Class');
const Course = require('../models/Course');
const Exam = require('../models/Exam');
const ExamCapture = require('../models/ExamCapture');
const Result = require('../models/Result');
const User = require('../models/User');
const asyncHandler = require('../utils/asyncHandler');

const getAdminSummary = asyncHandler(async (req, res) => {
  const [
    totalClasses,
    totalCourses,
    totalExams,
    totalStudents,
    totalScannedPapers,
    totalSavedResults,
    totalRejectedScans,
    totalDuplicates,
    passCount,
    failCount,
    recentClasses,
    recentCourses,
    recentExams,
    recentScans,
    recentResults,
  ] = await Promise.all([
    AcademicClass.countDocuments(),
    Course.countDocuments(),
    Exam.countDocuments(),
    User.countDocuments({ role: 'student' }),
    ExamCapture.countDocuments(),
    Result.countDocuments(),
    ExamCapture.countDocuments({ captureStatus: 'rejected' }),
    ExamCapture.countDocuments({ duplicateStatus: 'duplicate' }),
    Result.countDocuments({ status: 'pass' }),
    Result.countDocuments({ status: 'fail' }),
    AcademicClass.find({}).sort({ createdAt: -1 }).limit(5),
    Course.find({}).populate('classId', 'className classCode').sort({ createdAt: -1 }).limit(5),
    Exam.find({}).populate('classId', 'className classCode').populate('courseId', 'courseTitle courseCode').sort({ createdAt: -1 }).limit(5),
    ExamCapture.find({})
      .populate('capturedByAdminId', 'fullName studentId')
      .populate('classId', 'className classCode')
      .populate('courseId', 'courseTitle courseCode')
      .populate('examId', 'examTitle examCode')
      .sort({ createdAt: -1 })
      .limit(6),
    Result.find({})
      .populate('processedByAdminId', 'fullName studentId')
      .sort({ createdAt: -1 })
      .limit(6),
  ]);

  res.json({
    summary: {
      totalClasses,
      totalCourses,
      totalExams,
      totalStudents,
      totalScannedPapers,
      totalSavedResults,
      totalRejectedScans,
      totalDuplicates,
      passCount,
      failCount,
    },
    recent: {
      classes: recentClasses,
      courses: recentCourses,
      exams: recentExams,
      scans: recentScans,
      results: recentResults,
    },
  });
});

const getStudentSummary = asyncHandler(async (req, res) => {
  const results = await Result.find({ userId: req.user._id })
    .populate('courseId', 'courseTitle courseCode')
    .populate('examId', 'examTitle examCode examType')
    .sort({ createdAt: -1 });

  const latestResult = results[0] || null;
  const passCount = results.filter((item) => item.status === 'pass').length;
  const failCount = results.filter((item) => item.status === 'fail').length;
  const recentAuditLogs = await AuditLog.find({ userId: req.user._id }).sort({ createdAt: -1 }).limit(5);

  res.json({
    summary: {
      totalResults: results.length,
      passCount,
      failCount,
      latestResult,
    },
    results,
    recentAuditLogs,
  });
});

module.exports = {
  getAdminSummary,
  getStudentSummary,
};
