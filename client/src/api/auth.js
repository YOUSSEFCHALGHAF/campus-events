import { api } from './client';

export const loginRequest = (credentials) => api.post('/auth/login', credentials);
export const registerRequest = (data) => api.post('/auth/register', data);
export const meRequest = () => api.get('/auth/me');
