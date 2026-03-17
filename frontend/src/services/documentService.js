import { api } from './api';

export const documentService = {
    getAll: (params = {}) => {
        const query = new URLSearchParams(params).toString();
        return api.get(`/documents${query ? '?' + query : ''}`);
    },
    getById: (id) => api.get(`/documents/${id}`),
    search: (params) => {
        const query = new URLSearchParams(params).toString();
        return api.get(`/documents/search?${query}`);
    },
    upload: (formData) => api.upload('/documents', formData),
    uploadWithProgress: (formData, onProgress) => api.uploadWithProgress('/documents', formData, onProgress),
    update: (id, data) => api.put(`/documents/${id}`, data),
    delete: (id) => api.delete(`/documents/${id}`),
    addVersion: (id, formData) => api.upload(`/documents/${id}/versions`, formData),
    getVersions: (id) => api.get(`/documents/${id}/versions`),
    download: (id) => api.get(`/documents/${id}/download`),
    // Favorites
    toggleFavorite: (id) => api.post(`/documents/${id}/favorite`),
    getFavorites: () => api.get('/documents/favorites'),
    // Trash
    getTrash: () => api.get('/documents/trash'),
    restore: (id) => api.post(`/documents/${id}/restore`),
    permanentDelete: (id) => api.delete(`/documents/${id}/permanent`),
    // Move
    move: (id, folderId) => api.put(`/documents/${id}/move`, { folder_id: folderId }),
    // Categories
    getCategories: () => api.get('/documents/categories'),
};

export const notificationService = {
    getAll: () => api.get('/notifications'),
    markRead: (id) => api.post(`/notifications/${id}/read`),
    markAllRead: () => api.post('/notifications/read-all'),
};
