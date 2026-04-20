const AcademicClass = require('../models/Class');
const { logAuditEvent } = require('../services/auditService');
const asyncHandler = require('../utils/asyncHandler');

const getClasses = asyncHandler(async (req, res) => {
  const { status, search } = req.query;
  const filter = {};

  if (status) {
    filter.status = status;
  }

  if (search) {
    filter.$or = [
      { className: { $regex: search, $options: 'i' } },
      { classCode: { $regex: search, $options: 'i' } },
      { department: { $regex: search, $options: 'i' } },
    ];
  }

  const classes = await AcademicClass.find(filter).sort({ createdAt: -1 });

  res.json({
    classes,
  });
});

const getClassById = asyncHandler(async (req, res) => {
  const academicClass = await AcademicClass.findById(req.params.id);

  if (!academicClass) {
    res.status(404);
    throw new Error('Class was not found.');
  }

  res.json({
    classItem: academicClass,
  });
});

const createClass = asyncHandler(async (req, res) => {
  const { className, classCode, department, academicYear, semester, status, description } = req.body;

  if (!className || !classCode) {
    res.status(400);
    throw new Error('Class name and class code are required.');
  }

  const classItem = await AcademicClass.create({
    className,
    classCode: String(classCode).toUpperCase().trim(),
    department: department || '',
    academicYear: academicYear || '',
    semester: semester || '',
    status: status || 'active',
    description: description || '',
  });

  await logAuditEvent({
    userId: req.user._id,
    action: 'class-create',
    status: 'success',
    details: `Created class ${classItem.classCode}`,
    metadata: {
      classId: classItem._id,
    },
  });

  res.status(201).json({
    message: 'Class created successfully.',
    classItem,
  });
});

const updateClass = asyncHandler(async (req, res) => {
  const academicClass = await AcademicClass.findById(req.params.id);

  if (!academicClass) {
    res.status(404);
    throw new Error('Class was not found.');
  }

  const editableFields = ['className', 'department', 'academicYear', 'semester', 'status', 'description'];
  editableFields.forEach((field) => {
    if (req.body[field] !== undefined) {
      academicClass[field] = req.body[field];
    }
  });

  if (req.body.classCode !== undefined) {
    academicClass.classCode = String(req.body.classCode).toUpperCase().trim();
  }

  const updatedClass = await academicClass.save();

  await logAuditEvent({
    userId: req.user._id,
    action: 'class-update',
    status: 'success',
    details: `Updated class ${updatedClass.classCode}`,
    metadata: {
      classId: updatedClass._id,
    },
  });

  res.json({
    message: 'Class updated successfully.',
    classItem: updatedClass,
  });
});

module.exports = {
  getClasses,
  getClassById,
  createClass,
  updateClass,
};
