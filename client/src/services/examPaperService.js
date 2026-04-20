import api from './api';

const captureExamPaper = async (payload) => {
  const { data } = await api.post('/exam-paper/capture', payload);
  return data;
};

const processExamPaper = async (captureId) => {
  const { data } = await api.post('/exam-paper/process', { captureId });
  return data;
};

export default {
  captureExamPaper,
  processExamPaper,
};

