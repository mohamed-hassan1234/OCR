const User = require('../models/User');
const { logAuditEvent } = require('../services/auditService');
const asyncHandler = require('../utils/asyncHandler');
const generateToken = require('../utils/generateToken');

const sanitizeUser = (user) => ({
  _id: user._id,
  fullName: user.fullName,
  studentId: user.studentId,
  role: user.role,
  classId: user.classId,
  gender: user.gender,
  phone: user.phone,
  email: user.email,
  status: user.status,
  createdAt: user.createdAt,
  updatedAt: user.updatedAt,
});

const buildLoginResponse = async (user) => {
  const populatedUser = await User.findById(user._id)
    .select('-password')
    .populate('classId', 'className classCode department academicYear semester status');

  return {
    message: 'Login successful.',
    token: generateToken(user._id),
    user: sanitizeUser(populatedUser),
  };
};

const performLogin = async ({ studentId, password, expectedRole, auditAction }) => {
  if (!studentId || !password) {
    const error = new Error('Student ID and password are required.');
    error.statusCode = 400;
    throw error;
  }

  const normalizedStudentId = studentId.toUpperCase().trim();
  const user = await User.findOne({ studentId: normalizedStudentId }).select('+password');

  if (!user || !(await user.matchPassword(password))) {
    await logAuditEvent({
      action: auditAction,
      status: 'failure',
      details: `Failed login for ${normalizedStudentId}`,
      metadata: {
        studentId: normalizedStudentId,
        expectedRole,
      },
    });

    const error = new Error('Invalid ID or password.');
    error.statusCode = 401;
    throw error;
  }

  if (user.role !== expectedRole) {
    await logAuditEvent({
      userId: user._id,
      action: auditAction,
      status: 'failure',
      details: `Rejected login for ${user.studentId}. Required role: ${expectedRole}.`,
      metadata: {
        actualRole: user.role,
        expectedRole,
      },
    });

    const error = new Error(
      expectedRole === 'admin'
        ? 'This account does not have administrator access.'
        : 'This account is not a student account.'
    );
    error.statusCode = 403;
    throw error;
  }

  if (user.status !== 'active') {
    await logAuditEvent({
      userId: user._id,
      action: auditAction,
      status: 'failure',
      details: `Rejected login for inactive account ${user.studentId}`,
      metadata: {
        status: user.status,
      },
    });

    const error = new Error('This account is inactive.');
    error.statusCode = 403;
    throw error;
  }

  await logAuditEvent({
    userId: user._id,
    action: auditAction,
    status: 'success',
    details: `Successful ${auditAction} for ${user.studentId}`,
    metadata: {
      role: user.role,
    },
  });

  return buildLoginResponse(user);
};

const loginAdmin = asyncHandler(async (req, res) => {
  const payload = await performLogin({
    studentId: req.body.studentId,
    password: req.body.password,
    expectedRole: 'admin',
    auditAction: 'admin-login',
  });

  res.json(payload);
});

const loginStudent = asyncHandler(async (req, res) => {
  const payload = await performLogin({
    studentId: req.body.studentId,
    password: req.body.password,
    expectedRole: 'student',
    auditAction: 'student-login',
  });

  res.json(payload);
});

const getCurrentUser = asyncHandler(async (req, res) => {
  res.json({
    user: sanitizeUser(req.user),
  });
});

module.exports = {
  loginAdmin,
  loginStudent,
  getCurrentUser,
};
