import React, { createContext, useState, useEffect, useContext } from 'react';
import AsyncStorage from '@react-native-async-storage/async-storage';
import api from '../api/axios';

const AuthContext = createContext();

export const AuthProvider = ({ children }) => {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    // Uygulama açıldığında kayıtlı token var mı kontrol et
    const loadStorageData = async () => {
      try {
        const savedToken = await AsyncStorage.getItem('token');
        const savedUser = await AsyncStorage.getItem('user');
        if (savedToken && savedUser) {
          setUser(JSON.parse(savedUser));
        }
      } catch (e) {
        console.log("Veri yükleme hatası:", e);
      } finally {
        setLoading(false);
      }
    };
    loadStorageData();
  }, []);

  const login = async (email, password, selectedRole) => {
    try {
      const response = await api.post('/auth/login', { email, password });
      const { token, user: userData } = response.data;

      // Seçilen rol ile veritabanındaki rol uyuşuyor mu?
      if (userData.role !== selectedRole) {
        throw { response: { data: { message: `Bu hesap bir ${userData.role} hesabıdır. Lütfen doğru giriş ekranını kullanın.` } } };
      }

      await AsyncStorage.setItem('token', token);
      await AsyncStorage.setItem('user', JSON.stringify(userData));
      setUser(userData);
    } catch (error) {
      if (error.response) {
        console.log('Backend Hatası:', error.response.status, error.response.data);
      } else if (error.request) {
        console.log('Sunucuya Ulaşılamadı (Network Hatası):', error.request);
      } else {
        console.log('Kurulum Hatası:', error.message);
      }
      throw error;
    }
  };

  const logout = async () => {
    await AsyncStorage.removeItem('token');
    await AsyncStorage.removeItem('user');
    setUser(null);
  };

  const updateProfile = async (profileData) => {
    try {
      const response = await api.put('/users/profile', profileData);
      const userData = response.data.user;
      await AsyncStorage.setItem('user', JSON.stringify(userData));
      setUser(userData);
      return userData;
    } catch (error) {
      throw error;
    }
  };

  return (
    <AuthContext.Provider value={{ user, login, logout, updateProfile, loading }}>
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = () => useContext(AuthContext);