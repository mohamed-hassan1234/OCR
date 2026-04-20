import api from './api';

const getResults = async (params = {}) => {
  const { data } = await api.get('/results', { params });
  return data;
};

const getMyResults = async () => {
  const { data } = await api.get('/results/my-results');
  return data;
};

const getResultById = async (id) => {
  const { data } = await api.get(`/results/${id}`);
  return data;
};

export default {
  getResults,
  getMyResults,
  getResultById,
};
