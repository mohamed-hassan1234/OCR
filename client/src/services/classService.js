import api from './api';

const getClasses = async (params = {}) => {
  const { data } = await api.get('/classes', { params });
  return data;
};

const getClassById = async (id) => {
  const { data } = await api.get(`/classes/${id}`);
  return data;
};

const createClass = async (payload) => {
  const { data } = await api.post('/classes', payload);
  return data;
};

const updateClass = async (id, payload) => {
  const { data } = await api.put(`/classes/${id}`, payload);
  return data;
};

export default {
  getClasses,
  getClassById,
  createClass,
  updateClass,
};
