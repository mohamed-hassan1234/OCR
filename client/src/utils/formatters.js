export const formatDateTime = (value) => {
  if (!value) {
    return 'Not available';
  }

  return new Intl.DateTimeFormat('en-US', {
    dateStyle: 'medium',
    timeStyle: 'short',
  }).format(new Date(value));
};

export const getApiError = (error) =>
  error?.response?.data?.message || error?.message || 'Something went wrong.';

export const toSentenceCase = (value) => {
  if (!value) {
    return '';
  }

  const stringValue = String(value).replace(/[_-]+/g, ' ');
  return stringValue.charAt(0).toUpperCase() + stringValue.slice(1);
};

export const formatDate = (value) => {
  if (!value) {
    return 'Not available';
  }

  return new Intl.DateTimeFormat('en-US', {
    dateStyle: 'medium',
  }).format(new Date(value));
};

export const formatNumber = (value) => {
  if (value === null || value === undefined || value === '') {
    return '0';
  }

  return new Intl.NumberFormat('en-US').format(Number(value));
};

export const formatPercentage = (value) => {
  if (value === null || value === undefined || Number.isNaN(Number(value))) {
    return '0%';
  }

  return `${Number(value).toFixed(2).replace(/\.00$/, '')}%`;
};

export const truncateText = (value, length = 120) => {
  if (!value || value.length <= length) {
    return value || '';
  }

  return `${value.slice(0, length)}...`;
};
