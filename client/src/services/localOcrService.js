import Tesseract from 'tesseract.js';

const runLocalOcr = async (image, onProgress) => {
  const result = await Tesseract.recognize(image, 'eng', {
    logger: (message) => {
      onProgress?.(message);
    },
  });

  return {
    rawText: result.data.text || '',
    confidence: Number(result.data.confidence || 0),
    words: result.data.words || [],
  };
};

export default {
  runLocalOcr,
};
