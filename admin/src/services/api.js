import axios from 'axios';

const API_URL = process.env.REACT_APP_API_URL || 'http://localhost:5000';

const api = axios.create({
    baseURL: `${API_URL}/api`,
    headers: {
        'Content-Type': 'application/json',
    },
});

// Request interceptor to add auth token
api.interceptors.request.use(
    (config) => {
        const token = localStorage.getItem('token');
        if (token) {
            config.headers.Authorization = `Bearer ${token}`;
        }

        const selectedGymId = localStorage.getItem('selectedGymId');
        if (selectedGymId) {
            config.headers['X-Gym-Id'] = selectedGymId;
        }

        return config;
    },
    (error) => {
        return Promise.reject(error);
    }
);

// Response interceptor to handle errors
api.interceptors.response.use(
    (response) => response.data,
    (error) => {
        if (error.response?.status === 401) {
            // Unauthorized - clear token and redirect to login
            localStorage.removeItem('token');
            localStorage.removeItem('user');
            window.location.href = '/login';
        }
        return Promise.reject(error.response?.data || error.message);
    }
);

export default api;

// Auth services
export const authService = {
    login: (credentials) => api.post('/auth/login', credentials),
    register: (userData) => api.post('/auth/register', userData),
    getMe: () => api.get('/auth/me'),
    refresh: () => api.post('/auth/refresh'),
};

// User services
export const userService = {
    getAll: (params) => api.get('/users', { params }),
    getById: (id) => api.get(`/users/${id}`),
    update: (id, data) => api.put(`/users/${id}`, data),
    delete: (id) => api.delete(`/users/${id}`),
};

// Gym services
export const gymService = {
    getAll: (params) => api.get('/gyms', { params }),
    getById: (id) => api.get(`/gyms/${id}`),
    create: (data) => api.post('/gyms', data),
    update: (id, data) => api.put(`/gyms/${id}`, data),
    delete: (id) => api.delete(`/gyms/${id}`),
};

// Check-in services
export const checkinService = {
    getAll: (params) => api.get('/checkin', { params }),
    create: (data) => api.post('/checkin', data),
    checkout: (id) => api.put(`/checkin/${id}/checkout`),
    getStats: (params) => api.get('/checkin/stats', { params }),
};

// Subscription services
export const subscriptionService = {
    getAll: (params) => api.get('/subscriptions', { params }),
    getById: (id) => api.get(`/subscriptions/${id}`),
    create: (data) => api.post('/subscriptions', data),
    update: (id, data) => api.put(`/subscriptions/${id}`, data),
};

// Payment services
export const paymentService = {
    getAll: (params) => api.get('/payments', { params }),
    getById: (id) => api.get(`/payments/${id}`),
    create: (data) => api.post('/payments', data),
};

// Analytics services
export const analyticsService = {
    getDashboard: () => api.get('/analytics/dashboard'),
    getRevenue: (params) => api.get('/analytics/revenue', { params }),
    getMembers: (params) => api.get('/analytics/members', { params }),
    getRetention: (params) => api.get('/analytics/retention', { params }),
};

// Plan services
export const planService = {
    getAll: (params) => api.get('/plans', { params }),
    create: (data) => api.post('/plans', data),
    update: (id, data) => api.put(`/plans/${id}`, data),
    delete: (id) => api.delete(`/plans/${id}`),
};
