// Client HTTP UNIQUE de l'application : toutes les requêtes vers l'API passent par ici.
// Il ajoute le jeton, lit le JSON et transforme les erreurs en ApiError.
const BASE_URL = import.meta.env.VITE_API_URL || 'http://localhost:5000/api';
const TOKEN_KEY = 'campusevents_token';

// Stockage du jeton : localStorage le garde après un rechargement de la page (F2).
export const tokenStorage = {
  get: () => localStorage.getItem(TOKEN_KEY),
  set: (token) => localStorage.setItem(TOKEN_KEY, token),
  clear: () => localStorage.removeItem(TOKEN_KEY),
};

// Erreur renvoyée par l'API : code HTTP + message + erreurs par champ (422).
export class ApiError extends Error {
  constructor(status, message, errors = []) {
    super(message);
    this.status = status;
    this.errors = errors;
  }
}

// Fonction appelée quand l'API répond 401 alors qu'on avait un jeton (jeton expiré).
// AuthContext y branche sa fonction logout.
let onUnauthorized = null;
export function setUnauthorizedHandler(fn) {
  onUnauthorized = fn;
}

export async function request(path, { method = 'GET', body, params } = {}) {
  // Paramètres d'URL (?q=...&category=...) : on ignore les valeurs vides.
  const query = new URLSearchParams();
  Object.entries(params || {}).forEach(([key, value]) => {
    if (value !== undefined && value !== null && value !== '') query.set(key, value);
  });
  const url = `${BASE_URL}${path}${query.toString() ? `?${query}` : ''}`;

  const token = tokenStorage.get();
  const headers = { Accept: 'application/json' };
  if (body !== undefined) headers['Content-Type'] = 'application/json';
  if (token) headers.Authorization = `Bearer ${token}`;

  let response;
  try {
    response = await fetch(url, {
      method,
      headers,
      body: body !== undefined ? JSON.stringify(body) : undefined,
    });
  } catch {
    throw new ApiError(0, 'Impossible de joindre le serveur. Vérifiez que l’API est lancée.');
  }

  if (response.status === 204) return null; // pas de contenu (suppression, désinscription)
  const data = await response.json().catch(() => null);

  if (!response.ok) {
    if (response.status === 401 && token && onUnauthorized) onUnauthorized();
    throw new ApiError(response.status, data?.message || `Erreur ${response.status}`, data?.errors || []);
  }
  return data;
}

export const api = {
  get: (path, params) => request(path, { params }),
  post: (path, body) => request(path, { method: 'POST', body }),
  put: (path, body) => request(path, { method: 'PUT', body }),
  delete: (path) => request(path, { method: 'DELETE' }),
};

// Téléchargement d'un fichier protégé (ex. CSV des inscrits) : fetch avec le jeton, puis lien temporaire.
export async function downloadFile(path, fileName) {
  const token = tokenStorage.get();
  const response = await fetch(`${BASE_URL}${path}`, {
    headers: token ? { Authorization: `Bearer ${token}` } : {},
  });
  if (!response.ok) {
    const data = await response.json().catch(() => null);
    throw new ApiError(response.status, data?.message || `Erreur ${response.status}`);
  }
  const url = URL.createObjectURL(await response.blob());
  const link = document.createElement('a');
  link.href = url;
  link.download = fileName;
  link.click();
  URL.revokeObjectURL(url);
}
