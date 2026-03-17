import { api } from './api';

export const categoryService = {
    getAll: () => api.get('/categories'),
    create: (name) => api.post('/categories', { name }),
    update: (id, name) => api.put(`/categories/${id}`, { name }),
    delete: (id) => api.delete(`/categories/${id}`),
};
