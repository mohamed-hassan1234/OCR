import api from './api';

const loginStudent = async (payload) => {
  const { data } = await api.post('/auth/student/login', payload);
  return data;
};

const loginAdmin = async (payload) => {
  const { data } = await api.post('/auth/admin/login', payload);
  return data;
};

const getCurrentUser = async () => {
  const { data } = await api.get('/auth/me');
  return data;
};

export default {
  loginStudent,
  loginAdmin,
  getCurrentUser,
};
