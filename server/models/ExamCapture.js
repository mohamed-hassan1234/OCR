const mongoose = require('mongoose');

const extractedDataSchema = new mongoose.Schema(
  {
    studentId: {
      type: String,
      trim: true,
      uppercase: true,
      default: '',
    },
    classValue: {
      type: String,
      trim: true,
      default: '',
    },
    courseCode: {
      type: String,
      trim: true,
      uppercase: true,
      default: '',
    },
    marks: {
      type: Number,
      default: null,
    },
  },
  { _id: false }
);

const examCaptureSchema = new mongoose.Schema(
  {
    classId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Class',
      required: true,
      index: true,
    },
    courseId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Course',
      required: true,
      index: true,
    },
    examId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Exam',
      required: true,
      index: true,
    },
    capturedImage: {
      type: String,
      required: true,
    },
    processedImage: {
      type: String,
      default: '',
    },
    rawOcrText: {
      type: String,
      default: '',
    },
    extractedData: {
      type: extractedDataSchema,
      default: () => ({}),
    },
    ocrConfidence: {
      type: Number,
      default: 0,
    },
    validationStatus: {
      type: String,
      enum: ['pending', 'passed', 'failed', 'manual_review'],
      default: 'pending',
    },
    validationErrors: {
      type: [String],
      default: [],
    },
    duplicateStatus: {
      type: String,
      enum: ['pending', 'unique', 'duplicate'],
      default: 'pending',
    },
    captureStatus: {
      type: String,
      enum: ['captured', 'processing', 'rejected', 'saved'],
      default: 'captured',
    },
    capturedByAdminId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true,
    },
  },
  {
    timestamps: true,
  }
);

module.exports = mongoose.model('ExamCapture', examCaptureSchema);
