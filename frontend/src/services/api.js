import axios from 'axios';

const API_URL = '/api';

export const api = axios.create({
  baseURL: API_URL,
  headers: { 'Content-Type': 'application/json' },
  withCredentials: true,
});

api.interceptors.request.use((config) => {
  const token = localStorage.getItem('token');
  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
});

api.interceptors.response.use(
  (res) => res,
  (err) => {
    if (err.response && err.response.status === 401) {
      localStorage.removeItem('token');
      if (window.location.pathname !== '/login') {
        window.location.href = '/login';
      }
    }
    return Promise.reject(err);
  }
);

export const CATEGORIES = ['Electronics', 'Furniture', 'Clothing', 'Books', 'Home', 'Sports', 'Music', 'Other'];

export const formatPrice = (n) => {
  if (n == null) return '';
  return `RWF ${Math.round(Number(n)).toLocaleString('en-US')}`;
};
