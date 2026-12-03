import axios from 'axios';

const API_BASE = import.meta.env.VITE_API_BASE_URL || '/api/v1';
const BACKEND_URL = import.meta.env.VITE_BACKEND_URL || "http://localhost:5000";
const BACKEND_BASE_URL = `${BACKEND_URL.replace(/\/+$/, '')}/`;

const api = axios.create({
  baseURL: API_BASE,
  withCredentials: true,
});

// Attach JWT token from localStorage
api.interceptors.request.use((config) => {
  const token = localStorage.getItem('accessToken');
  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
});

// Auth
export const authApi = {
  getLoginUrl: () =>
    new URL(
      `${API_BASE.replace(/\/+$/, '')}/auth/google/login`,
      BACKEND_BASE_URL,
    ).toString(),
  getMe: () => api.get('/auth/me'),
  logout: () => api.get('/auth/logout'),
};

// Projects
export const projectsApi = {
  list: () => api.get('/projects'),
  getById: (id) => api.get(`/projects/${id}`),
  downloadImage: (id) => api.get(`/projects/${id}/image/download`, {
    responseType: 'blob',
  }),
  create: (formData) => api.post('/projects', formData, {
    headers: { 'Content-Type': 'multipart/form-data' },
    timeout: 300000, // 5 min for AI generation
  }),
  generateVideo: (projectId) => api.post('/generate-video', { projectId }, {
    timeout: 600000, // 10 min for video
  }),
};

// Subscriptions
export const paymentsApi = {
  listPlans: () => api.get('/payments/plans'),
  initiate: (planId) => api.post('/payments/initiate', { planId }),
  confirm: (sessionId) => api.post('/payments/confirm', { sessionId }),
};

export default api;
