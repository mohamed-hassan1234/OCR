const mongoose = require('mongoose');

const snapshotStringField = {
  type: String,
  trim: true,
  default: '',
};

const resultSchema = new mongoose.Schema(
  {
    userId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true,
    },
    classId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Class',
      required: true,
    },
    courseId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Course',
      required: true,
    },
    examId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Exam',
      required: true,
    },
    studentSnapshot: {
      fullName: snapshotStringField,
      studentId: snapshotStringField,
      gender: snapshotStringField,
    },
    classSnapshot: {
      className: snapshotStringField,
      classCode: snapshotStringField,
      department: snapshotStringField,
      academicYear: snapshotStringField,
      semester: snapshotStringField,
    },
    courseSnapshot: {
      courseTitle: snapshotStringField,
      courseCode: snapshotStringField,
      semester: snapshotStringField,
      academicYear: snapshotStringField,
      instructorName: snapshotStringField,
    },
    examSnapshot: {
      examTitle: snapshotStringField,
      examType: snapshotStringField,
      examCode: snapshotStringField,
      totalMarks: {
        type: Number,
        default: 0,
      },
      passMark: {
        type: Number,
        default: 0,
      },
      examDate: {
        type: Date,
        default: null,
      },
    },
    marks: {
      type: Number,
      required: true,
    },
    percentage: {
      type: Number,
      required: true,
    },
    grade: {
      type: String,
      required: true,
    },
    status: {
      type: String,
      enum: ['pass', 'fail'],
      required: true,
    },
    sourceCaptureId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'ExamCapture',
      required: true,
    },
    sourceImage: {
      type: String,
      default: '',
    },
    extractedData: {
      type: mongoose.Schema.Types.Mixed,
      default: null,
    },
    ocrConfidence: {
      type: Number,
      default: 0,
    },
    processedByAdminId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true,
    },
    remarks: {
      type: String,
      trim: true,
      default: '',
    },
  },
  {
    timestamps: true,
  }
);

resultSchema.index({ userId: 1 });
resultSchema.index({ examId: 1 });
resultSchema.index({ userId: 1, examId: 1 }, { unique: true });

module.exports = mongoose.model('Result', resultSchema);
