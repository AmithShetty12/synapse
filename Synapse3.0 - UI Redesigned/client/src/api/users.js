import { api } from '../lib/axios';

export const usersApi = {
  updateProfile: (payload) => api.put('/users/me', payload).then((r) => r.data),
  changePassword: (payload) => api.put('/users/me/password', payload).then((r) => r.data),
  uploadAvatar: (file) => {
    const formData = new FormData();
    formData.append('avatar', file);
    return api
      .post('/users/me/avatar', formData, { headers: { 'Content-Type': 'multipart/form-data' } })
      .then((r) => r.data);
  },
  removeAvatar: () => api.delete('/users/me/avatar').then((r) => r.data),
};
