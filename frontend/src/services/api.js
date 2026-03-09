// src/services/api.js
import axios from 'axios';

const api = axios.create({
    baseURL: import.meta.env.VITE_API_BASE_URL || 'http://localhost:5000/api',
    headers: {
        'Content-Type': 'application/json',
    },
});

api.interceptors.request.use((config) => {
    const token = localStorage.getItem('token');
    if (token) {
        config.headers.Authorization = `Bearer ${token}`;
    }
    return config;
});

// ==================== AUTH ENDPOINTS ====================
export const register = (name, email, password) => api.post('/auth/register', { name, email, password });
export const login = (email, password) => api.post('/auth/login', { email, password });
export const getCurrentUser = () => api.get('/auth/me');

// ==================== COURSE ENDPOINTS ====================
export const getCourses = () => api.get('/courses');
export const getCourse = (id) => api.get(`/courses/${id}`);
export const createCourse = (courseData) => api.post('/courses', courseData);
export const updateCourse = (id, courseData) => api.put(`/courses/${id}`, courseData);
export const deleteCourse = (id) => api.delete(`/courses/${id}`);
export const getCourseNotes = (courseId) => api.get(`/courses/${courseId}/notes`);
export const createCourseNote = (courseId, noteData) => api.post(`/courses/${courseId}/notes`, noteData);
export const deleteCourseNote = (courseId, noteId) => api.delete(`/courses/${courseId}/notes/${noteId}`);

// ==================== NOTES ENDPOINTS ====================
export const getNotes = (params = {}) => api.get('/notes', { params });
export const getNote = (id) => api.get(`/notes/${id}`);
export const createNote = (noteData) => api.post('/notes', noteData);
export const updateNote = (id, noteData) => api.put(`/notes/${id}`, noteData);
export const deleteNote = (id) => api.delete(`/notes/${id}`);
export const toggleFavorite = (id) => api.patch(`/notes/${id}/favorite`);

// ==================== STUDY SESSIONS ENDPOINTS ====================
export const getStats = () => api.get('/sessions/stats');
export const createSession = (sessionData) => api.post('/sessions', sessionData);

// ==================== GEMINI ENDPOINTS ====================
export const sendChatMessage = (message) => api.post('/gemini/chat', { message });

// ==================== HEALTH CHECK ====================
export const healthCheck = () => api.get('/health');

// Export the api instance as default for custom requests
export default api;