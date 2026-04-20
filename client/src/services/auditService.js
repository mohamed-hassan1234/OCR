import api from './api';

const getAuditLogs = async (params = {}) => {
  const { data } = await api.get('/audit-logs', { params });
  return data;
};

export default {
  getAuditLogs,
};
