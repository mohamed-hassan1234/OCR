const AUTH_STORAGE_KEY = 'ocr-exam-entry-auth';

export const getStoredAuth = () => {
  const rawAuth = window.localStorage.getItem(AUTH_STORAGE_KEY);

  if (!rawAuth) {
    return { token: '', user: null };
  }

  try {
    return JSON.parse(rawAuth);
  } catch (error) {
    return { token: '', user: null };
  }
};

export const storeAuth = (authState) => {
  window.localStorage.setItem(AUTH_STORAGE_KEY, JSON.stringify(authState));
};

export const clearStoredAuth = () => {
  window.localStorage.removeItem(AUTH_STORAGE_KEY);
};

export const getStoredToken = () => getStoredAuth()?.token || '';
