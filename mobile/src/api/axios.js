import axios from 'axios';
import AsyncStorage from '@react-native-async-storage/async-storage';


const BASE_URL = 'http://10.45.215.130:5000/api'; 

const api = axios.create({
  baseURL: BASE_URL,
  timeout: 10000, // 10 saniye timeout — sonsuz beklemeyi önler
});

// token'ı her isteğe otomatik ekleyelim
api.interceptors.request.use(async (config) => {
  const token = await AsyncStorage.getItem('token');
  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
});

export default api;