const Result = require('../models/Result');
const asyncHandler = require('../utils/asyncHandler');

const buildResultQuery = (req) => {
  if (req.user.role !== 'admin') {
    return { userId: req.user._id };
  }

  const { classId, courseId, examId, status, search } = req.query;
  const filter = {};

  if (classId) filter.classId = classId;
  if (courseId) filter.courseId = courseId;
  if (examId) filter.examId = examId;
  if (status) filter.status = status;
  if (search) {
    filter.$or = [
      { 'studentSnapshot.fullName': { $regex: search, $options: 'i' } },
      { 'studentSnapshot.studentId': { $regex: search, $options: 'i' } },
    ];
  }

  return filter;
};

const resultPopulate = [
  { path: 'userId', select: 'fullName studentId classId status email phone gender', populate: { path: 'classId', select: 'className classCode' } },
  { path: 'classId', select: 'className classCode department academicYear semester status' },
  { path: 'courseId', select: 'courseTitle courseCode semester academicYear instructorName status' },
  { path: 'examId', select: 'examTitle examType examCode totalMarks passMark examDate status' },
  { path: 'sourceCaptureId', select: 'capturedImage processedImage rawOcrText extractedData ocrConfidence validationStatus validationErrors duplicateStatus captureStatus createdAt updatedAt' },
  { path: 'processedByAdminId', select: 'fullName studentId' },
];

const getResults = asyncHandler(async (req, res) => {
  if (req.user.role !== 'admin') {
    res.status(403);
    throw new Error('Access denied for this action.');
  }

  const results = await Result.find(buildResultQuery(req))
    .populate(resultPopulate)
    .sort({ createdAt: -1 });

  res.json({
    results,
  });
});

const getMyResults = asyncHandler(async (req, res) => {
  const results = await Result.find({ userId: req.user._id })
    .populate(resultPopulate)
    .sort({ createdAt: -1 });

  res.json({
    results,
  });
});

const getResultById = asyncHandler(async (req, res) => {
  const query = req.user.role === 'admin' ? { _id: req.params.id } : { _id: req.params.id, userId: req.user._id };

  const result = await Result.findOne(query).populate(resultPopulate);

  if (!result) {
    res.status(404);
    throw new Error('Exam result was not found.');
  }

  res.json({
    result,
  });
});

module.exports = {
  getResults,
  getMyResults,
  getResultById,
};
