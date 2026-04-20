import api from './api';

const getStudents = async () => {
  const { data } = await api.get('/admin/students');
  return data;
};

const getResults = async () => {
  const { data } = await api.get('/admin/results');
  return data;
};

const captureExamPaper = async (payload) => {
  const { data } = await api.post('/exam-paper/capture', payload);
  return data;
};

const processExamPaper = async (captureId) => {
  const { data } = await api.post('/exam-paper/process', { captureId });
  return data;
};

export default {
  getStudents,
  getResults,
  captureExamPaper,
  processExamPaper,
};
