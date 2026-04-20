import api from './api';

const getExams = async (params = {}) => {
  const { data } = await api.get('/exams', { params });
  return data;
};

const getExamById = async (id) => {
  const { data } = await api.get(`/exams/${id}`);
  return data;
};

const createExam = async (payload) => {
  const { data } = await api.post('/exams', payload);
  return data;
};

const updateExam = async (id, payload) => {
  const { data } = await api.put(`/exams/${id}`, payload);
  return data;
};

export default {
  getExams,
  getExamById,
  createExam,
  updateExam,
};
