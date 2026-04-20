const AcademicClass = require('../models/Class');
const Course = require('../models/Course');
const { logAuditEvent } = require('../services/auditService');
const asyncHandler = require('../utils/asyncHandler');

const getCourses = asyncHandler(async (req, res) => {
  const { classId, status, search } = req.query;
  const filter = {};

  if (classId) filter.classId = classId;
  if (status) filter.status = status;
  if (search) {
    filter.$or = [
      { courseTitle: { $regex: search, $options: 'i' } },
      { courseCode: { $regex: search, $options: 'i' } },
      { instructorName: { $regex: search, $options: 'i' } },
    ];
  }

  const courses = await Course.find(filter)
    .populate('classId', 'className classCode department academicYear semester status')
    .sort({ createdAt: -1 });

  res.json({
    courses,
  });
});

const getCourseById = asyncHandler(async (req, res) => {
  const course = await Course.findById(req.params.id).populate(
    'classId',
    'className classCode department academicYear semester status'
  );

  if (!course) {
    res.status(404);
    throw new Error('Course was not found.');
  }

  res.json({
    course,
  });
});

const createCourse = asyncHandler(async (req, res) => {
  const {
    courseTitle,
    courseCode,
    classId,
    creditHours,
    semester,
    academicYear,
    instructorName,
    status,
    description,
  } = req.body;

  if (!courseTitle || !courseCode || !classId) {
    res.status(400);
    throw new Error('Course title, course code, and class are required.');
  }

  const academicClass = await AcademicClass.findById(classId);
  if (!academicClass) {
    res.status(400);
    throw new Error('Selected class does not exist.');
  }

  const course = await Course.create({
    courseTitle,
    courseCode: String(courseCode).toUpperCase().trim(),
    classId,
    creditHours: Number(creditHours || 0),
    semester: semester || '',
    academicYear: academicYear || '',
    instructorName: instructorName || '',
    status: status || 'active',
    description: description || '',
  });

  await logAuditEvent({
    userId: req.user._id,
    action: 'course-create',
    status: 'success',
    details: `Created course ${course.courseCode}`,
    metadata: {
      classId: academicClass._id,
      courseId: course._id,
    },
  });

  res.status(201).json({
    message: 'Course created successfully.',
    course,
  });
});

const updateCourse = asyncHandler(async (req, res) => {
  const course = await Course.findById(req.params.id);

  if (!course) {
    res.status(404);
    throw new Error('Course was not found.');
  }

  if (req.body.classId && String(req.body.classId) !== String(course.classId)) {
    const academicClass = await AcademicClass.findById(req.body.classId);
    if (!academicClass) {
      res.status(400);
      throw new Error('Selected class does not exist.');
    }
    course.classId = req.body.classId;
  }

  const editableFields = [
    'courseTitle',
    'creditHours',
    'semester',
    'academicYear',
    'instructorName',
    'status',
    'description',
  ];
  editableFields.forEach((field) => {
    if (req.body[field] !== undefined) {
      course[field] = req.body[field];
    }
  });

  if (req.body.courseCode !== undefined) {
    course.courseCode = String(req.body.courseCode).toUpperCase().trim();
  }

  const updatedCourse = await course.save();

  await logAuditEvent({
    userId: req.user._id,
    action: 'course-update',
    status: 'success',
    details: `Updated course ${updatedCourse.courseCode}`,
    metadata: {
      courseId: updatedCourse._id,
      classId: updatedCourse.classId,
    },
  });

  res.json({
    message: 'Course updated successfully.',
    course: updatedCourse,
  });
});

module.exports = {
  getCourses,
  getCourseById,
  createCourse,
  updateCourse,
};
