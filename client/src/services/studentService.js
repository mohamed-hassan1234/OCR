import api from './api';

const getStudents = async (params = {}) => {
  const { data } = await api.get('/students', { params });
  return data;
};

const getStudentById = async (id) => {
  const { data } = await api.get(`/students/${id}`);
  return data;
};

const createStudent = async (payload) => {
  const { data } = await api.post('/students', payload);
  return data;
};

const updateStudent = async (id, payload) => {
  const { data } = await api.put(`/students/${id}`, payload);
  return data;
};

export default {
  getStudents,
  getStudentById,
  createStudent,
  updateStudent,
};
