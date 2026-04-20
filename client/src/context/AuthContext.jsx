import { createContext, useEffect, useMemo, useState } from 'react';

import authService from '../services/authService';
import { clearStoredAuth, getStoredAuth, storeAuth } from '../utils/storage';

export const AuthContext = createContext(null);

export const AuthProvider = ({ children }) => {
  const [authState, setAuthState] = useState(() => getStoredAuth());
  const [initializing, setInitializing] = useState(true);

  useEffect(() => {
    const hydrateAuth = async () => {
      const storedAuth = getStoredAuth();

      if (!storedAuth?.token) {
        setInitializing(false);
        return;
      }

      try {
        const { user } = await authService.getCurrentUser();
        const nextState = { token: storedAuth.token, user };
        setAuthState(nextState);
        storeAuth(nextState);
      } catch (error) {
        clearStoredAuth();
        setAuthState({ token: '', user: null });
      } finally {
        setInitializing(false);
      }
    };

    hydrateAuth();
  }, []);

  const login = async (credentials, mode = 'student') => {
    const response = mode === 'admin' ? await authService.loginAdmin(credentials) : await authService.loginStudent(credentials);
    const nextState = { token: response.token, user: response.user };
    setAuthState(nextState);
    storeAuth(nextState);
    return response;
  };

  const logout = () => {
    clearStoredAuth();
    setAuthState({ token: '', user: null });
  };

  const value = useMemo(
    () => ({
      token: authState.token,
      user: authState.user,
      initializing,
      isAuthenticated: Boolean(authState.token),
      isAdmin: authState.user?.role === 'admin',
      isStudent: authState.user?.role === 'student',
      login,
      logout,
    }),
    [authState.token, authState.user, initializing]
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
};
