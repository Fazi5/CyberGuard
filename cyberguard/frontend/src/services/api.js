import axios from 'axios';

const API_URL = 'http://localhost:3000';

const api = axios.create({
    baseURL: API_URL,
    headers: {
        'Content-Type': 'application/json',
    },
});

// Add token to requests
api.interceptors.request.use((config) => {
    const token = localStorage.getItem('token');
    if (token) {
        config.headers.Authorization = `Bearer ${token}`;
    }
    return config;
});

// Handle 401 errors
api.interceptors.response.use(
    (response) => response,
    (error) => {
        // A wrong password is also a 401; the login page shows that one itself.
        const signingIn = error.config?.url?.startsWith('/auth/');
        if (error.response?.status === 401 && !signingIn) {
            localStorage.removeItem('token');
            localStorage.removeItem('user');
            window.location.href = '/login';
        }
        return Promise.reject(error);
    }
);

// Auth API
export const authAPI = {
    login: (username, password) => api.post('/auth/login', { username, password }),
    register: (username, password) => api.post('/auth/register', { username, password }),
};

// Threats API
export const threatsAPI = {
    getAll: () => api.get('/threats'),
    getOne: (id) => api.get(`/threats/${id}`),
    getStats: () => api.get('/threats/stats'),
    create: (data) => api.post('/threats', data),
    update: (id, data) => api.patch(`/threats/${id}`, data),
    delete: (id) => api.delete(`/threats/${id}`),
};

// Incidents API
export const incidentsAPI = {
    getAll: () => api.get('/incidents'),
    getOne: (id) => api.get(`/incidents/${id}`),
    getStats: () => api.get('/incidents/stats'),
    create: (data) => api.post('/incidents', data),
    update: (id, data) => api.patch(`/incidents/${id}`, data),
    delete: (id) => api.delete(`/incidents/${id}`),
};

// Scans API
export const scansAPI = {
    getAll: () => api.get('/scans'),
    getOne: (id) => api.get(`/scans/${id}`),
    run: (target, scanType) => api.post('/scans', { target, scanType }),
    delete: (id) => api.delete(`/scans/${id}`),
};

export default api;
