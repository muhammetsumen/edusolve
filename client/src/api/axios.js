import axios from 'axios';

// Bu axios örneği, backend API isteklerini merkezi olarak yönetmek için kullanılır.
// Tüm istekler http://localhost:5000/api kök adresine gönderilecektir.
const api = axios.create({
  baseURL: 'http://localhost:5000/api',
  headers: {
    'Content-Type': 'application/json',
  },
});

export const getTeachers = () => api.get('/users/teachers');

export default api;
