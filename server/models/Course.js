const mongoose = require('mongoose');

const courseSchema = new mongoose.Schema(
  {
    courseTitle: {
      type: String,
      required: [true, 'Course title is required.'],
      trim: true,
    },
    courseCode: {
      type: String,
      required: [true, 'Course code is required.'],
      trim: true,
      uppercase: true,
    },
    classId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Class',
      required: [true, 'Class is required.'],
    },
    creditHours: {
      type: Number,
      default: 0,
      min: 0,
    },
    semester: {
      type: String,
      trim: true,
      default: '',
    },
    academicYear: {
      type: String,
      trim: true,
      default: '',
    },
    instructorName: {
      type: String,
      trim: true,
      default: '',
    },
    status: {
      type: String,
      enum: ['active', 'inactive'],
      default: 'active',
    },
    description: {
      type: String,
      trim: true,
      default: '',
    },
  },
  {
    timestamps: true,
  }
);

courseSchema.index({ classId: 1 });
courseSchema.index({ courseCode: 1, classId: 1, academicYear: 1, semester: 1 }, { unique: true });

module.exports = mongoose.model('Course', courseSchema);
