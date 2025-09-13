import axios from 'axios';
import { mockAPI } from './mockData';

const API_BASE_URL = import.meta.env.VITE_API_URL || 'http://localhost:3001/api';
const USE_MOCK_API = import.meta.env.VITE_USE_MOCK_API !== 'false'; // Default to true

export const api = axios.create({
  baseURL: API_BASE_URL,
  headers: {
    'Content-Type': 'application/json',
  },
});

// Request interceptor to add auth token
api.interceptors.request.use(
  (config) => {
    const token = localStorage.getItem('auth_token');
    if (token) {
      config.headers.Authorization = `Bearer ${token}`;
    }
    return config;
  },
  (error) => {
    return Promise.reject(error);
  }
);

// Response interceptor to handle common errors
api.interceptors.response.use(
  (response) => response,
  (error) => {
    if (error.response?.status === 401) {
      localStorage.removeItem('auth_token');
      window.location.href = '/auth';
    }
    return Promise.reject(error);
  }
);

// Mock API wrapper for development
export const apiCall = {
  async post(endpoint: string, data: any) {
    if (USE_MOCK_API) {
      switch (endpoint) {
        case '/auth/signin':
          return { data: await mockAPI.signIn(data.email, data.password) };
        case '/auth/signup':
          return { data: await mockAPI.signUp(data.name, data.email, data.password) };
        case '/jobs':
          return { data: await mockAPI.createJob(data) };
        case '/resumes/upload':
          return { data: await mockAPI.uploadResumes(data.get('resumes'), data.get('jobId')) };
        default:
          throw new Error(`Mock endpoint not implemented: ${endpoint}`);
      }
    }
    return api.post(endpoint, data);
  },

  async get(endpoint: string) {
    if (USE_MOCK_API) {
      switch (endpoint) {
        case '/auth/verify':
          return { data: await mockAPI.verifyToken() };
        case '/jobs':
          return { data: await mockAPI.fetchJobs() };
        default:
          if (endpoint.startsWith('/resumes/job/')) {
            const jobId = endpoint.split('/').pop();
            return { data: await mockAPI.fetchResumesByJob(jobId!) };
          }
          if (endpoint.startsWith('/resumes/matched/')) {
            const jobId = endpoint.split('/').pop();
            return { data: await mockAPI.fetchMatchedResumes(jobId!) };
          }
          throw new Error(`Mock endpoint not implemented: ${endpoint}`);
      }
    }
    return api.get(endpoint);
  },

  async delete(endpoint: string) {
    if (USE_MOCK_API) {
      if (endpoint.startsWith('/jobs/')) {
        const jobId = endpoint.split('/').pop();
        return { data: await mockAPI.deleteJob(jobId!) };
      }
      throw new Error(`Mock endpoint not implemented: ${endpoint}`);
    }
    return api.delete(endpoint);
  },
};

export default api;