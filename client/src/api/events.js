import { api, downloadFile } from './client';

export const getEvents = (params) => api.get('/events', params);        // { items, page, totalPages, total }
export const getEvent = (id) => api.get(`/events/${id}`);
export const registerToEvent = (id) => api.post(`/events/${id}/registrations`);
export const unregisterFromEvent = (id) => api.delete(`/events/${id}/registrations`);

// Sprint 3 : publication et modification (F6, F7)
export const createEvent = (data) => api.post('/events', data);
export const updateEvent = (id, data) => api.put(`/events/${id}`, data);
export const deleteEvent = (id) => api.delete(`/events/${id}`);

// F11 : commentaires
export const getComments = (id) => api.get(`/events/${id}/comments`);
export const addComment = (id, text) => api.post(`/events/${id}/comments`, { text });
export const deleteComment = (commentId) => api.delete(`/comments/${commentId}`);

// F16 (bonus) : export CSV des inscrits
export const exportParticipants = (id) => downloadFile(`/events/${id}/participants.csv`, `inscrits-${id}.csv`);
