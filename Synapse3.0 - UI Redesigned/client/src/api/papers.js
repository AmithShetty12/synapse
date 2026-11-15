import { api } from '../lib/axios';

export const papersApi = {
  list: (params) => api.get('/papers', { params }).then((r) => r.data),
  lookup: (identifier) => api.post('/papers/lookup', { identifier }).then((r) => r.data),
  save: (payload) => api.post('/papers', payload).then((r) => r.data),
  get: (id) => api.get(`/papers/${id}`).then((r) => r.data),
  update: (id, payload) => api.put(`/papers/${id}`, payload).then((r) => r.data),
  remove: (id) => api.delete(`/papers/${id}`).then((r) => r.data),
  expand: (id) => api.get(`/papers/${id}/expand`).then((r) => r.data),
  uploadPdf: (id, file) => {
    const formData = new FormData();
    formData.append('pdf', file);
    return api
      .post(`/papers/${id}/pdf`, formData, { headers: { 'Content-Type': 'multipart/form-data' } })
      .then((r) => r.data);
  },
  removePdf: (id) => api.delete(`/papers/${id}/pdf`).then((r) => r.data),
};
