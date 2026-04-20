const roundToTwo = (value) => Number(Number(value).toFixed(2));

const calculateGrade = (percentage) => {
  if (percentage >= 80) return 'A';
  if (percentage >= 70) return 'B';
  if (percentage >= 60) return 'C';
  if (percentage >= 50) return 'D';
  return 'F';
};

const calculateResultOutcome = ({ marks, totalMarks, passMark }) => {
  const percentage = totalMarks > 0 ? roundToTwo((marks / totalMarks) * 100) : 0;
  const grade = calculateGrade(percentage);
  const status = marks >= passMark ? 'pass' : 'fail';

  return {
    marks,
    percentage,
    grade,
    status,
  };
};

const buildStudentSnapshot = (student) => ({
  fullName: student.fullName || '',
  studentId: student.studentId || '',
  gender: student.gender || '',
});

const buildClassSnapshot = (academicClass) => ({
  className: academicClass.className || '',
  classCode: academicClass.classCode || '',
  department: academicClass.department || '',
  academicYear: academicClass.academicYear || '',
  semester: academicClass.semester || '',
});

const buildCourseSnapshot = (course) => ({
  courseTitle: course.courseTitle || '',
  courseCode: course.courseCode || '',
  semester: course.semester || '',
  academicYear: course.academicYear || '',
  instructorName: course.instructorName || '',
});

const buildExamSnapshot = (exam) => ({
  examTitle: exam.examTitle || '',
  examType: exam.examType || '',
  examCode: exam.examCode || '',
  totalMarks: exam.totalMarks || 0,
  passMark: exam.passMark || 0,
  examDate: exam.examDate || null,
});

module.exports = {
  calculateResultOutcome,
  buildStudentSnapshot,
  buildClassSnapshot,
  buildCourseSnapshot,
  buildExamSnapshot,
};
