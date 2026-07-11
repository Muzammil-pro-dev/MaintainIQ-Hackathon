import axios from 'axios';

const API = axios.create({
  baseURL: 'http://localhost:5000/api', // Humara local Node.js server port
});

// Request Interceptor to attach JWT token smoothly before hitting backend
API.interceptors.request.use((config) => {
  const token = localStorage.getItem('token');
  if (token && config.headers) {
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
}, (error) => {
  return Promise.reject(error);
});

export default API;