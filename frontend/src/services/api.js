import axios from 'axios';

const API_URL = import.meta.env.VITE_API_URL || '/api';

export function getApiErrorMessage(error, fallback = 'Something went wrong. Please try again.') {
  const data = error?.response?.data;
  const value = data?.error ?? data?.message ?? error?._displayMessage ?? error?.message;
  if (typeof value === 'string' && value.trim()) return value;
  if (value && typeof value === 'object' && typeof value.message === 'string') {
    return value.message;
  }
  return fallback;
}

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
    let message = err.message;
    try {
      if (err.response && err.response.data && err.response.data.error) {
        message = err.response.data.error;
      }
    } catch {}
    err._displayMessage = message;
    return Promise.reject(err);
  }
);

export const CATEGORIES = ['Electronics', 'Furniture', 'Clothing', 'Books', 'Home', 'Sports', 'Music', 'Other'];

export const formatPrice = (n) => {
  if (n == null) return '';
  return `RWF ${Math.round(Number(n)).toLocaleString('en-US')}`;
};
