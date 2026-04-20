const AcademicClass = require('../models/Class');
const Course = require('../models/Course');
const Exam = require('../models/Exam');
const { logAuditEvent } = require('../services/auditService');
const asyncHandler = require('../utils/asyncHandler');

const getExams = asyncHandler(async (req, res) => {
  const { classId, courseId, examType, status, search } = req.query;
  const filter = {};

  if (classId) filter.classId = classId;
  if (courseId) filter.courseId = courseId;
  if (examType) filter.examType = examType;
  if (status) filter.status = status;
  if (search) {
    filter.$or = [
      { examTitle: { $regex: search, $options: 'i' } },
      { examCode: { $regex: search, $options: 'i' } },
      { examType: { $regex: search, $options: 'i' } },
    ];
  }

  const exams = await Exam.find(filter)
    .populate('classId', 'className classCode')
    .populate('courseId', 'courseTitle courseCode')
    .sort({ examDate: -1, createdAt: -1 });

  res.json({
    exams,
  });
});

const getExamById = asyncHandler(async (req, res) => {
  const exam = await Exam.findById(req.params.id)
    .populate('classId', 'className classCode department academicYear semester status')
    .populate('courseId', 'courseTitle courseCode semester academicYear instructorName status');

  if (!exam) {
    res.status(404);
    throw new Error('Exam was not found.');
  }

  res.json({
    exam,
  });
});

const validateExamRelationships = async ({ classId, courseId, totalMarks, passMark }) => {
  const academicClass = await AcademicClass.findById(classId);
  if (!academicClass) {
    throw new Error('Selected class does not exist.');
  }

  const course = await Course.findById(courseId);
  if (!course) {
    throw new Error('Selected course does not exist.');
  }

  if (String(course.classId) !== String(classId)) {
    throw new Error('Selected course does not belong to selected class.');
  }

  if (Number(passMark) > Number(totalMarks)) {
    throw new Error('Pass mark must not exceed total marks.');
  }

  return {
    academicClass,
    course,
  };
};

const createExam = asyncHandler(async (req, res) => {
  const {
    examTitle,
    examType,
    examCode,
    classId,
    courseId,
    totalMarks,
    passMark,
    examDate,
    status,
    description,
  } = req.body;

  if (!examTitle || !examType || !examCode || !classId || !courseId || totalMarks === undefined || passMark === undefined || !examDate) {
    res.status(400);
    throw new Error('Exam title, type, code, class, course, total marks, pass mark, and exam date are required.');
  }

  try {
    await validateExamRelationships({ classId, courseId, totalMarks, passMark });
  } catch (error) {
    res.status(400);
    throw error;
  }

  const exam = await Exam.create({
    examTitle,
    examType,
    examCode: String(examCode).toUpperCase().trim(),
    classId,
    courseId,
    totalMarks: Number(totalMarks),
    passMark: Number(passMark),
    examDate,
    status: status || 'active',
    description: description || '',
  });

  await logAuditEvent({
    userId: req.user._id,
    action: 'exam-create',
    status: 'success',
    details: `Created exam ${exam.examCode}`,
    metadata: {
      examId: exam._id,
      classId,
      courseId,
    },
  });

  res.status(201).json({
    message: 'Exam created successfully.',
    exam,
  });
});

const updateExam = asyncHandler(async (req, res) => {
  const exam = await Exam.findById(req.params.id);

  if (!exam) {
    res.status(404);
    throw new Error('Exam was not found.');
  }

  const nextClassId = req.body.classId || exam.classId;
  const nextCourseId = req.body.courseId || exam.courseId;
  const nextTotalMarks = req.body.totalMarks !== undefined ? req.body.totalMarks : exam.totalMarks;
  const nextPassMark = req.body.passMark !== undefined ? req.body.passMark : exam.passMark;

  try {
    await validateExamRelationships({
      classId: nextClassId,
      courseId: nextCourseId,
      totalMarks: nextTotalMarks,
      passMark: nextPassMark,
    });
  } catch (error) {
    res.status(400);
    throw error;
  }

  const editableFields = ['examTitle', 'examType', 'status', 'description', 'examDate'];
  editableFields.forEach((field) => {
    if (req.body[field] !== undefined) {
      exam[field] = req.body[field];
    }
  });

  if (req.body.examCode !== undefined) {
    exam.examCode = String(req.body.examCode).toUpperCase().trim();
  }
  if (req.body.classId !== undefined) exam.classId = req.body.classId;
  if (req.body.courseId !== undefined) exam.courseId = req.body.courseId;
  if (req.body.totalMarks !== undefined) exam.totalMarks = Number(req.body.totalMarks);
  if (req.body.passMark !== undefined) exam.passMark = Number(req.body.passMark);

  const updatedExam = await exam.save();

  await logAuditEvent({
    userId: req.user._id,
    action: 'exam-update',
    status: 'success',
    details: `Updated exam ${updatedExam.examCode}`,
    metadata: {
      examId: updatedExam._id,
      classId: updatedExam.classId,
      courseId: updatedExam.courseId,
    },
  });

  res.json({
    message: 'Exam updated successfully.',
    exam: updatedExam,
  });
});

module.exports = {
  getExams,
  getExamById,
  createExam,
  updateExam,
};
