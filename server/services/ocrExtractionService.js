const collapseWhitespace = (value = '') => value.replace(/\s+/g, ' ').trim();

const sanitizeOcrText = (value = '') =>
  String(value || '')
    .replace(/\r/g, '\n')
    .replace(/[|]/g, 'I')
    .replace(/[“”]/g, '"')
    .replace(/[‘’]/g, "'")
    .replace(/[^\S\n]+/g, ' ')
    .trim();

const normalizeStudentId = (value = '') =>
  collapseWhitespace(String(value || '').toUpperCase())
    .replace(/\s+/g, '')
    .replace(/[^A-Z0-9-]/g, '');

const normalizeCourseCode = (value = '') =>
  collapseWhitespace(String(value || '').toUpperCase())
    .replace(/\s+/g, '')
    .replace(/[^A-Z0-9-]/g, '');

const normalizeClassValue = (value = '') => collapseWhitespace(String(value || '').toUpperCase());

const normalizeClassComparable = (value = '') => normalizeClassValue(value).replace(/[^A-Z0-9]/g, '');

const normalizeMarksValue = (value) => {
  if (value === null || value === undefined || value === '') {
    return null;
  }

  const normalized = String(value).replace(/,/g, '.');
  const match = normalized.match(/(\d+(?:\.\d+)?)/);

  return match ? Number(match[1]) : null;
};

const findFirstMatch = (text, patterns = []) => {
  for (const pattern of patterns) {
    const match = text.match(pattern);
    if (match?.[1]) {
      return collapseWhitespace(match[1]);
    }
  }

  return '';
};

const deriveFallbackStudentId = (text = '') => {
  const match = text.match(/\b[A-Z]{2,}[0-9]{2,}[A-Z0-9-]*\b/);
  return match?.[0] || '';
};

const deriveFallbackCourseCode = (text = '') => {
  const match = text.match(/\b[A-Z]{3,}[0-9]{2,}[A-Z0-9-]*\b/);
  return match?.[0] || '';
};

const studentPatterns = [
  /(?:STUDENT\s*ID|STUDENT\s*NO|ID|REG(?:ISTRATION)?\s*NO)\s*[:#-]?\s*([A-Z0-9-]+)/i,
];
const classPatterns = [
  /(?:CLASS\s*CODE|CLASS|LEVEL)\s*[:#-]?\s*([A-Z0-9\s-]+)/i,
];
const coursePatterns = [
  /(?:COURSE\s*CODE|COURSE|SUBJECT\s*CODE)\s*[:#-]?\s*([A-Z0-9-]+)/i,
];
const markPatterns = [
  /(?:MARKS|SCORE|MARK|TOTAL\s*MARKS|OBTAINED)\s*[:#-]?\s*([0-9]+(?:\.[0-9]+)?(?:\s*\/\s*[0-9]+(?:\.[0-9]+)?)?)/i,
];

const extractFieldsFromOcr = ({ rawOcrText = '', extractedData = {} }) => {
  const sanitizedText = sanitizeOcrText(rawOcrText);

  const studentId = normalizeStudentId(
    extractedData.studentId || findFirstMatch(sanitizedText, studentPatterns) || deriveFallbackStudentId(sanitizedText)
  );
  const classValue = normalizeClassValue(extractedData.classValue || findFirstMatch(sanitizedText, classPatterns));
  const courseCode = normalizeCourseCode(
    extractedData.courseCode || findFirstMatch(sanitizedText, coursePatterns) || deriveFallbackCourseCode(sanitizedText)
  );
  const marks = normalizeMarksValue(extractedData.marks ?? findFirstMatch(sanitizedText, markPatterns));

  return {
    rawOcrText: sanitizedText,
    extractedData: {
      studentId,
      classValue,
      courseCode,
      marks,
    },
  };
};

module.exports = {
  extractFieldsFromOcr,
  normalizeStudentId,
  normalizeCourseCode,
  normalizeClassValue,
  normalizeClassComparable,
  normalizeMarksValue,
};
