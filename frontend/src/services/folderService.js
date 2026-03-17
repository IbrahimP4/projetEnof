import { api } from './api';

export const folderService = {
    getAll: (parentId = null) => api.get(`/folders${parentId ? '?parent_id=' + parentId : ''}`),
    getAllFlat: () => api.get('/folders/all'),
    getById: (id) => api.get(`/folders/${id}`),
    create: (data) => api.post('/folders', data),
    rename: (id, name) => api.put(`/folders/${id}`, { name }),
    delete: (id) => api.delete(`/folders/${id}`),
};
