import { api } from '../lib/axios';

export const collectionsApi = {
  list: () => api.get('/collections').then((r) => r.data),
  get: (id) => api.get(`/collections/${id}`).then((r) => r.data),
  create: (payload) => api.post('/collections', payload).then((r) => r.data),
  update: (id, payload) => api.put(`/collections/${id}`, payload).then((r) => r.data),
  remove: (id) => api.delete(`/collections/${id}`).then((r) => r.data),
  addPaper: (id, paperId) => api.post(`/collections/${id}/papers`, { paperId }).then((r) => r.data),
  removePaper: (id, paperId) => api.delete(`/collections/${id}/papers/${paperId}`).then((r) => r.data),
};
