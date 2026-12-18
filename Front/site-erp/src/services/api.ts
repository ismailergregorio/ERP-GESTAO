import axios from 'axios';
import type { ApiError } from '../types/api';
import { toast } from 'react-toastify';

export const api = axios.create({
  baseURL: import.meta.env.VITE_API_URL || 'http://localhost:8080/api/v1',
  timeout: 15000,
  headers: { 'Content-Type': 'application/json' },
});

api.interceptors.request.use((config) => {
  const token = sessionStorage.getItem('erp_v2_token');
  if (token) config.headers.Authorization = `Bearer ${token}`;
  return config;
});

api.interceptors.response.use(
  (response) => response,
  (error) => {
    const data = error.response?.data as ApiError | undefined;
    const message = data?.message || (error.code === 'ECONNABORTED' ? 'A requisição excedeu o tempo limite.' : 'Não foi possível concluir a operação.');
    if (error.response?.status !== 401) toast.error(message);
    return Promise.reject(error);
  },
);
