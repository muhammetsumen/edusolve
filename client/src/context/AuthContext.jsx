import { createContext, useContext, useEffect, useState } from 'react';
import api from '../api/axios';

const AuthContext = createContext(null);

const getStoredUser = () => {
  const storedUser = localStorage.getItem('eduSolveUser');
  if (!storedUser) return null;
  try {
    return JSON.parse(storedUser);
  } catch {
    localStorage.removeItem('eduSolveUser');
    return null;
  }
};

export const AuthProvider = ({ children }) => {
  const [token, setToken] = useState(() => localStorage.getItem('eduSolveToken') || '');
  const [user, setUser] = useState(() => getStoredUser());
  const [loading, setLoading] = useState(() => {
    const storedToken = localStorage.getItem('eduSolveToken');
    const storedUser = localStorage.getItem('eduSolveUser');
    return Boolean(storedToken && !storedUser);
  });

  const setAuthHeader = (tokenValue) => {
    if (tokenValue) {
      api.defaults.headers.common.Authorization = `Bearer ${tokenValue}`;
    } else {
      delete api.defaults.headers.common.Authorization;
    }
  };

  useEffect(() => {
    setAuthHeader(token);
  }, [token]);

  useEffect(() => {
    if (!token || user) {
      return;
    }

    const fetchCurrentUser = async () => {
      try {
        const response = await api.get('/auth/me');
        setUser(response.data.user);
        localStorage.setItem('eduSolveUser', JSON.stringify(response.data.user));
      } catch (error) {
        setToken('');
        setUser(null);
        setAuthHeader('');
        localStorage.removeItem('eduSolveToken');
        localStorage.removeItem('eduSolveUser');
      } finally {
        setLoading(false);
      }
    };

    fetchCurrentUser();
  }, [token, user]);

  const saveSession = (userData, tokenData) => {
    localStorage.setItem('eduSolveToken', tokenData);
    localStorage.setItem('eduSolveUser', JSON.stringify(userData));
    setToken(tokenData);
    setUser(userData);
    setAuthHeader(tokenData);
  };

  const login = async (credentials) => {
    const response = await api.post('/auth/login', credentials);
    saveSession(response.data.user, response.data.token);
    return response.data;
  };

  const register = async (registerData) => {
    const response = await api.post('/auth/register', registerData);
    saveSession(response.data.user, response.data.token);
    return response.data;
  };

  const logout = () => {
    setUser(null);
    setToken('');
    setAuthHeader('');
    localStorage.removeItem('eduSolveToken');
    localStorage.removeItem('eduSolveUser');
  };

  return (
    <AuthContext.Provider
      value={{ user, token, loading, login, register, logout, isAuthenticated: Boolean(user) }}
    >
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = () => {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error('useAuth must be used within AuthProvider');
  }
  return context;
};