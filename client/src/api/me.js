import { api } from './client';

export const getMyRegistrations = () => api.get('/me/registrations'); // F8
export const getMyEvents = () => api.get('/me/events');               // F9 (avec les inscrits)
export const updateProfile = (data) => api.put('/me', data);          // F12 -> { user }
export const changePassword = (data) => api.put('/me/password', data); // F12 -> 204
