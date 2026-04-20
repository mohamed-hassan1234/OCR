import api from './api';

const getAdminSummary = async () => {
  const { data } = await api.get('/dashboard/admin');
  return data;
};

const getStudentSummary = async () => {
  const { data } = await api.get('/dashboard/student');
  return data;
};

export default {
  getAdminSummary,
  getStudentSummary,
};
