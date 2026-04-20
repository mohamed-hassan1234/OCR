import api from './api';

const scanExamPaper = async (payload) => {
  const { data } = await api.post('/exam-entry/scan', payload);
  return data;
};

export default {
  scanExamPaper,
};
