const mongoose = require('mongoose');

const examSchema = new mongoose.Schema(
  {
    examTitle: {
      type: String,
      required: [true, 'Exam title is required.'],
      trim: true,
    },
    examType: {
      type: String,
      required: [true, 'Exam type is required.'],
      trim: true,
    },
    examCode: {
      type: String,
      required: [true, 'Exam code is required.'],
      trim: true,
      uppercase: true,
    },
    classId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Class',
      required: [true, 'Class is required.'],
      index: true,
    },
    courseId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Course',
      required: [true, 'Course is required.'],
    },
    totalMarks: {
      type: Number,
      required: [true, 'Total marks is required.'],
      min: 0,
    },
    passMark: {
      type: Number,
      required: [true, 'Pass mark is required.'],
      min: 0,
    },
    examDate: {
      type: Date,
      required: [true, 'Exam date is required.'],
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

examSchema.index({ courseId: 1 });
examSchema.index({ examCode: 1, courseId: 1 }, { unique: true });

module.exports = mongoose.model('Exam', examSchema);
