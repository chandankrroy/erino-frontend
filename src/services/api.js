import axios from 'axios';

// Create axios instance with default configuration
const api = axios.create({
  baseURL: process.env.REACT_APP_API_URL || 'http://localhost:5000/api',
  withCredentials: true,
  timeout: 10000,
});

// Request interceptor
api.interceptors.request.use(
  (config) => {
    // Add any request headers if needed
    return config;
  },
  (error) => {
    return Promise.reject(error);
  }
);

// Response interceptor
api.interceptors.response.use(
  (response) => {
    return response;
  },
  (error) => {
    if (error.response?.status === 401) {
      // Handle unauthorized access
      console.log('Unauthorized access, redirecting to login');
      // You can dispatch a logout action here if using Redux
    }
    return Promise.reject(error);
  }
);

// Authentication API
export const authAPI = {
  login: (email, password) => 
    api.post('/auth/login', { email, password }),
  
  register: (userData) => 
    api.post('/auth/register', userData),
  
  logout: () => 
    api.post('/auth/logout'),
  
  me: () => 
    api.get('/auth/me'),
};

// Leads API
export const leadsAPI = {
  getAll: (params = {}) => 
    api.get('/leads', { params }),
  
  getById: (id) => 
    api.get(`/leads/${id}`),
  
  create: (leadData) => 
    api.post('/leads', leadData),
  
  update: (id, leadData) => 
    api.put(`/leads/${id}`, leadData),
  
  delete: (id) => 
    api.delete(`/leads/${id}`),
};

export default api;
