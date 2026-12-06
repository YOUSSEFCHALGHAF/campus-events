// Une fonction par route de l'API (voir le tableau des routes du README).
import { api } from './client.js';

export const authApi = {
  register: (data) => api.post('/auth/register', data),
  login: (email, password) => api.post('/auth/login', { email, password }),
  me: () => api.get('/auth/me'),
};

export const eventsApi = {
  list: ({ q, category, page, limit }) => api.get('/events', { q, category, page, limit }),
  get: (id) => api.get(`/events/${id}`),
  create: (data) => api.post('/events', data),
  update: (id, data) => api.put(`/events/${id}`, data),
  remove: (id) => api.delete(`/events/${id}`),
  register: (id) => api.post(`/events/${id}/registrations`),
  unregister: (id) => api.delete(`/events/${id}/registrations`),
  comments: (id) => api.get(`/events/${id}/comments`),
  addComment: (id, text) => api.post(`/events/${id}/comments`, { text }),
  removeComment: (commentId) => api.delete(`/comments/${commentId}`),
  exportCsv: (id) => api.download(`/events/${id}/participants.csv`),
};

export const meApi = {
  registrations: () => api.get('/me/registrations'),
  events: () => api.get('/me/events'),
  updateProfile: (data) => api.put('/me', data),
  changePassword: (currentPassword, newPassword) => api.put('/me/password', { currentPassword, newPassword }),
};
