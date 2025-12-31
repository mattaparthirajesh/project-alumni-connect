import axios from 'axios';

const API_BASE_URL = 'http://localhost:5000/api';

// Create axios instance with base configuration
const api = axios.create({
    baseURL: API_BASE_URL,
    headers: {
        'Content-Type': 'application/json',
    },
});

// Request interceptor to add JWT token to all requests
api.interceptors.request.use(
    (config) => {
        const token = localStorage.getItem('access_token');
        if (token) {
            config.headers.Authorization = `Bearer ${token}`;
        }
        return config;
    },
    (error) => {
        return Promise.reject(error);
    }
);

// Response interceptor for error handling
api.interceptors.response.use(
    (response) => response,
    (error) => {
        if (error.response?.status === 401 || error.response?.status === 422) {
            // Token expired or invalid - redirect to login
            localStorage.removeItem('access_token');
            localStorage.removeItem('user');
            window.location.href = '/login';
        }
        return Promise.reject(error);
    }
);

// Auth API calls
export const authAPI = {
    login: (email, password) =>
        api.post('/auth/login', { email, password }),

    register: (email, password, full_name, role) =>
        api.post('/auth/register', { email, password, full_name, role }),
};

// User API calls
export const userAPI = {
    getMe: () => api.get('/users/me'),

    getAllUsers: () => api.get('/users/'),

    getUserById: (id) => api.get(`/users/${id}`),

    updateProfile: (data) => api.put('/users/me', data),

    getUsersByRole: (role) => api.get(`/users/?role=${role}`),
};

// Message API calls
export const messageAPI = {
    getAllMessages: () => api.get('/messages/'),

    getConversations: () => api.get('/messages/conversations'),

    getConversationWith: (userId) => api.get(`/messages/conversation/${userId}`),

    sendMessage: (receiverId, content) =>
        api.post('/messages/', { receiver_id: receiverId, content }),

    markAsRead: (messageId) => api.put(`/messages/${messageId}/read`),
};

// Connection API calls
export const connectionAPI = {
    getAllConnections: () => api.get('/connections/'),

    getPendingConnections: () => api.get('/connections/pending'),

    getAcceptedConnections: () => api.get('/connections/accepted'),

    sendConnectionRequest: (receiverId, message) =>
        api.post('/connections/', { receiver_id: receiverId, message }),

    updateConnectionStatus: (connectionId, status) =>
        api.put(`/connections/${connectionId}`, { status }),

    acceptConnection: (connectionId) =>
        api.put(`/connections/${connectionId}`, { status: 'accepted' }),

    rejectConnection: (connectionId) =>
        api.put(`/connections/${connectionId}`, { status: 'rejected' }),
    rejectConnection: (connectionId) =>
        api.put(`/connections/${connectionId}`, { status: 'rejected' }),
};

// Job API calls
export const jobAPI = {
    getAllJobs: () => api.get('/jobs/'),
    createJob: (jobData) => api.post('/jobs/', jobData),
    getJobById: (id) => api.get(`/jobs/${id}`),
};

// Event API calls
export const eventAPI = {
    getAllEvents: () => api.get('/events/'),
    createEvent: (eventData) => api.post('/events/', eventData),
    getEventById: (id) => api.get(`/events/${id}`),
    joinEvent: (id) => api.post(`/events/${id}/join`),
};

export const uploadAPI = {
    uploadFile: (file) => {
        const formData = new FormData();
        formData.append('file', file);
        return api.post('/upload/', formData, {
            headers: {
                'Content-Type': 'multipart/form-data',
            },
        });
    },
};

export default api;
