const AcademicClass = require('../models/Class');
const User = require('../models/User');
const { logAuditEvent } = require('../services/auditService');
const asyncHandler = require('../utils/asyncHandler');

const studentPopulate = 'classId';

const getStudents = asyncHandler(async (req, res) => {
  const { classId, status, search } = req.query;
  const filter = {
    role: 'student',
  };

  if (classId) filter.classId = classId;
  if (status) filter.status = status;
  if (search) {
    filter.$or = [
      { fullName: { $regex: search, $options: 'i' } },
      { studentId: { $regex: search, $options: 'i' } },
      { email: { $regex: search, $options: 'i' } },
    ];
  }

  const students = await User.find(filter)
    .select('-password')
    .populate(studentPopulate, 'className classCode department academicYear semester status')
    .sort({ createdAt: -1 });

  res.json({
    students,
  });
});

const getStudentById = asyncHandler(async (req, res) => {
  const student = await User.findOne({ _id: req.params.id, role: 'student' })
    .select('-password')
    .populate(studentPopulate, 'className classCode department academicYear semester status');

  if (!student) {
    res.status(404);
    throw new Error('Student was not found.');
  }

  res.json({
    student,
  });
});

const createStudent = asyncHandler(async (req, res) => {
  const { fullName, studentId, password, classId, gender, phone, email, status } = req.body;

  if (!fullName || !studentId || !password || !classId) {
    res.status(400);
    throw new Error('Full name, student ID, password, and class are required.');
  }

  const academicClass = await AcademicClass.findById(classId);
  if (!academicClass) {
    res.status(400);
    throw new Error('Selected class does not exist.');
  }

  const normalizedStudentId = String(studentId).toUpperCase().trim();
  const existingUser = await User.findOne({ studentId: normalizedStudentId });
  if (existingUser) {
    res.status(400);
    throw new Error('A user with this student ID already exists.');
  }

  const student = await User.create({
    fullName,
    studentId: normalizedStudentId,
    password,
    classId,
    gender: gender || '',
    phone: phone || '',
    email: email || '',
    status: status || 'active',
    role: 'student',
  });

  await logAuditEvent({
    userId: req.user._id,
    action: 'student-create',
    status: 'success',
    details: `Created student ${student.studentId}`,
    metadata: {
      studentUserId: student._id,
      classId,
    },
  });

  const savedStudent = await User.findById(student._id)
    .select('-password')
    .populate(studentPopulate, 'className classCode department academicYear semester status');

  res.status(201).json({
    message: 'Student registered successfully.',
    student: savedStudent,
  });
});

const updateStudent = asyncHandler(async (req, res) => {
  const student = await User.findOne({ _id: req.params.id, role: 'student' }).select('+password');

  if (!student) {
    res.status(404);
    throw new Error('Student was not found.');
  }

  if (req.body.classId && String(req.body.classId) !== String(student.classId)) {
    const academicClass = await AcademicClass.findById(req.body.classId);
    if (!academicClass) {
      res.status(400);
      throw new Error('Selected class does not exist.');
    }
    student.classId = req.body.classId;
  }

  const editableFields = ['fullName', 'gender', 'phone', 'email', 'status'];
  editableFields.forEach((field) => {
    if (req.body[field] !== undefined) {
      student[field] = req.body[field];
    }
  });

  if (req.body.studentId !== undefined) {
    student.studentId = String(req.body.studentId).toUpperCase().trim();
  }

  if (req.body.password) {
    student.password = req.body.password;
  }

  const updatedStudent = await student.save();

  await logAuditEvent({
    userId: req.user._id,
    action: 'student-update',
    status: 'success',
    details: `Updated student ${updatedStudent.studentId}`,
    metadata: {
      studentUserId: updatedStudent._id,
      classId: updatedStudent.classId,
    },
  });

  const populatedStudent = await User.findById(updatedStudent._id)
    .select('-password')
    .populate(studentPopulate, 'className classCode department academicYear semester status');

  res.json({
    message: 'Student updated successfully.',
    student: populatedStudent,
  });
});

module.exports = {
  getStudents,
  getStudentById,
  createStudent,
  updateStudent,
};
