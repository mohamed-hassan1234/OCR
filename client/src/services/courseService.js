import api from './api';

const getCourses = async (params = {}) => {
  const { data } = await api.get('/courses', { params });
  return data;
};

const getCourseById = async (id) => {
  const { data } = await api.get(`/courses/${id}`);
  return data;
};

const createCourse = async (payload) => {
  const { data } = await api.post('/courses', payload);
  return data;
};

const updateCourse = async (id, payload) => {
  const { data } = await api.put(`/courses/${id}`, payload);
  return data;
};

export default {
  getCourses,
  getCourseById,
  createCourse,
  updateCourse,
};
