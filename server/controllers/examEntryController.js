const asyncHandler = require('../utils/asyncHandler');
const { processExamEntryScan } = require('../services/examEntryService');

const scanExamEntry = asyncHandler(async (req, res) => {
  const response = await processExamEntryScan({
    classId: req.body.classId,
    courseId: req.body.courseId,
    examId: req.body.examId,
    capturedImage: req.body.capturedImage,
    processedImage: req.body.processedImage,
    rawOcrText: req.body.rawOcrText,
    extractedData: req.body.extractedData,
    ocrConfidence: req.body.ocrConfidence,
    adminUser: req.user,
  });

  res.json(response);
});

module.exports = {
  scanExamEntry,
};
