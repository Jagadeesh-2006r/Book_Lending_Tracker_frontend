import React, { createContext, useState, useEffect } from 'react';
import api from '../utils/api';
import { useNavigate } from 'react-router-dom';

export const AuthContext = createContext();

export const AuthProvider = ({ children }) => {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);
  const navigate = useNavigate();

  useEffect(() => {
    const token = localStorage.getItem('token');
    const userData = localStorage.getItem('user');
    if (token && userData) {
      setUser(JSON.parse(userData));
    }
    setLoading(false);
  }, []);

  const login = async (email, password) => {
    const res = await api.post('/auth/login', { email, password });
    localStorage.setItem('token', res.data.accessToken);
    const userData = { id: res.data.id, name: res.data.name, email: res.data.email, role: res.data.role };
    localStorage.setItem('user', JSON.stringify(userData));
    setUser(userData);
    return userData.role;
  };

  const adminLogin = async (email, password) => {
    const res = await api.post('/auth/admin-login', { email, password });
    localStorage.setItem('token', res.data.accessToken);
    const userData = { id: res.data.id, name: res.data.name, email: res.data.email, role: res.data.role };
    localStorage.setItem('user', JSON.stringify(userData));
    setUser(userData);
    return userData.role;
  };

  const logout = () => {
    const isAdmin = JSON.parse(localStorage.getItem('user'))?.role === 'ADMIN';
    localStorage.removeItem('token');
    localStorage.removeItem('user');
    setUser(null);
    navigate(isAdmin ? '/admin/login' : '/login');
  };

  return (
    <AuthContext.Provider value={{ user, login, adminLogin, logout, loading }}>
      {!loading && children}
    </AuthContext.Provider>
  );
};
