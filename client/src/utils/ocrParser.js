const collapseWhitespace = (value = '') => value.replace(/\s+/g, ' ').trim();

export const sanitizeOcrText = (value = '') =>
  String(value || '')
    .replace(/\r/g, '\n')
    .replace(/[|]/g, 'I')
    .replace(/[“”]/g, '"')
    .replace(/[‘’]/g, "'")
    .replace(/[^\S\n]+/g, ' ')
    .trim();

export const normalizeStudentId = (value = '') =>
  collapseWhitespace(String(value || '').toUpperCase())
    .replace(/\s+/g, '')
    .replace(/[^A-Z0-9-]/g, '');

export const normalizeCourseCode = (value = '') =>
  collapseWhitespace(String(value || '').toUpperCase())
    .replace(/\s+/g, '')
    .replace(/[^A-Z0-9-]/g, '');

export const normalizeClassValue = (value = '') => collapseWhitespace(String(value || '').toUpperCase());

export const normalizeMarksValue = (value) => {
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

const deriveFallbackStudentId = (text = '') => {
  const match = text.match(/\b[A-Z]{2,}[0-9]{2,}[A-Z0-9-]*\b/);
  return match?.[0] || '';
};

const deriveFallbackCourseCode = (text = '') => {
  const match = text.match(/\b[A-Z]{3,}[0-9]{2,}[A-Z0-9-]*\b/);
  return match?.[0] || '';
};

export const extractFieldsFromText = (rawText = '') => {
  const sanitizedText = sanitizeOcrText(rawText);

  return {
    studentId: normalizeStudentId(findFirstMatch(sanitizedText, studentPatterns) || deriveFallbackStudentId(sanitizedText)),
    classValue: normalizeClassValue(findFirstMatch(sanitizedText, classPatterns)),
    courseCode: normalizeCourseCode(findFirstMatch(sanitizedText, coursePatterns) || deriveFallbackCourseCode(sanitizedText)),
    marks: normalizeMarksValue(findFirstMatch(sanitizedText, markPatterns)),
  };
};
