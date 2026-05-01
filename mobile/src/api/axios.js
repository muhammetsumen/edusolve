import axios from 'axios';
import AsyncStorage from '@react-native-async-storage/async-storage';

// DİKKAT: '192.168.x.x' kısmına kendi bilgisayarının IP adresini yazmalısın!
// Windows'ta 'ipconfig' yazarak 'IPv4 Address' kısmından bulabilirsin.
const BASE_URL = 'http://192.168.137.1:5000/api'; 

const api = axios.create({
  baseURL: BASE_URL,
});

// Web'deki gibi token'ı her isteğe otomatik ekleyelim
api.interceptors.request.use(async (config) => {
  const token = await AsyncStorage.getItem('token');
  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
});

export default api;