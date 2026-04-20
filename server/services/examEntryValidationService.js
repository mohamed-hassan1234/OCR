const {
  normalizeClassComparable,
  normalizeCourseCode,
  normalizeMarksValue,
  normalizeStudentId,
} = require('./ocrExtractionService');

const minimumConfidence = Number(process.env.OCR_MIN_CONFIDENCE || 60);

const getValidationStatus = (errors) => {
  if (!errors.length) {
    return 'passed';
  }

  return errors.includes('OCR confidence too low') ? 'manual_review' : 'failed';
};

const extractedClassMatches = (extractedClassValue, academicClass) => {
  const extractedComparable = normalizeClassComparable(extractedClassValue);
  const classNameComparable = normalizeClassComparable(academicClass.className);
  const classCodeComparable = normalizeClassComparable(academicClass.classCode);

  return Boolean(
    extractedComparable &&
      (extractedComparable === classCodeComparable ||
        extractedComparable === classNameComparable ||
        extractedComparable.includes(classCodeComparable) ||
        classNameComparable.includes(extractedComparable))
  );
};

const validateExamEntry = ({
  academicClass,
  course,
  exam,
  student,
  extractedData,
  ocrConfidence,
  existingResult,
}) => {
  const errors = [];
  const normalizedMarks = normalizeMarksValue(extractedData.marks);

  if (!academicClass) {
    errors.push('Selected class does not exist.');
  }

  if (!course) {
    errors.push('Selected course does not exist.');
  }

  if (!exam) {
    errors.push('Selected exam does not exist.');
  }

  if (academicClass && course && String(course.classId) !== String(academicClass._id)) {
    errors.push('Selected course does not belong to selected class.');
  }

  if (course && exam && String(exam.courseId) !== String(course._id)) {
    errors.push('Selected exam does not belong to selected course.');
  }

  if (!normalizeStudentId(extractedData.studentId)) {
    errors.push('Student ID not detected');
  }

  if (!extractedData.classValue) {
    errors.push('Class not detected');
  }

  if (!normalizeCourseCode(extractedData.courseCode)) {
    errors.push('Course code not detected');
  }

  if (normalizedMarks === null) {
    errors.push('Marks not detected');
  }

  if (!student && normalizeStudentId(extractedData.studentId)) {
    errors.push('Student not found');
  }

  if (student && academicClass && String(student.classId) !== String(academicClass._id)) {
    errors.push('Student does not belong to selected class');
  }

  if (student && student.status !== 'active') {
    errors.push('Student account is inactive');
  }

  if (academicClass && extractedData.classValue && !extractedClassMatches(extractedData.classValue, academicClass)) {
    errors.push('Extracted class does not match selected class');
  }

  if (course && extractedData.courseCode && normalizeCourseCode(extractedData.courseCode) !== normalizeCourseCode(course.courseCode)) {
    errors.push('Extracted course code does not match selected course');
  }

  if (normalizedMarks !== null && !Number.isFinite(normalizedMarks)) {
    errors.push('Marks value is invalid');
  }

  if (normalizedMarks !== null && normalizedMarks < 0) {
    errors.push('Marks value is invalid');
  }

  if (exam && normalizedMarks !== null && normalizedMarks > exam.totalMarks) {
    errors.push('Marks exceed total marks');
  }

  if (Number(ocrConfidence || 0) < minimumConfidence) {
    errors.push('OCR confidence too low');
  }

  if (existingResult) {
    errors.push('This result has already been saved for this student in the selected exam.');
  }

  return {
    isValid: errors.length === 0,
    primaryReason: errors[0] || '',
    validationErrors: errors,
    duplicateDetected: Boolean(existingResult),
    validationStatus: getValidationStatus(errors),
    normalizedMarks,
    minimumConfidence,
  };
};

module.exports = {
  validateExamEntry,
};
