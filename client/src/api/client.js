// =====================================================================
// Client HTTP unique (NF-Q4) : toutes les pages passent par ici.
// - ajoute automatiquement l'en-tête Authorization: Bearer <token>
// - transforme les réponses d'erreur de l'API en ApiError lisible
// - prévient l'AuthContext quand le jeton est expiré (401) → F2
// =====================================================================
export const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:5000/api';
const TOKEN_KEY = 'campusevents.token';

export const tokenStore = {
  get: () => { try { return localStorage.getItem(TOKEN_KEY); } catch { return null; } },
  set: (t) => { try { localStorage.setItem(TOKEN_KEY, t); } catch { /* stockage indisponible */ } },
  clear: () => { try { localStorage.removeItem(TOKEN_KEY); } catch { /* idem */ } },
};

export class ApiError extends Error {
  constructor(status, message, errors = []) {
    super(message);
    this.status = status;
    this.errors = errors; // [{ field, message }] pour les 422
  }

  // { title: 'Le titre doit…', date: '…' } : pratique pour afficher sous les champs
  fieldErrors() {
    return Object.fromEntries((this.errors || []).map((e) => [e.field, e.message]));
  }
}

let onUnauthorized = null;
export function setUnauthorizedHandler(fn) { onUnauthorized = fn; }

function buildUrl(path, params) {
  const url = new URL(API_URL + path);
  Object.entries(params || {}).forEach(([k, v]) => {
    if (v !== undefined && v !== null && v !== '') url.searchParams.set(k, v);
  });
  return url;
}

async function request(method, path, { body, params, raw = false } = {}) {
  const token = tokenStore.get();
  const headers = { Accept: raw ? '*/*' : 'application/json' };
  if (body !== undefined) headers['Content-Type'] = 'application/json';
  if (token) headers.Authorization = `Bearer ${token}`;

  let res;
  try {
    res = await fetch(buildUrl(path, params), {
      method,
      headers,
      body: body !== undefined ? JSON.stringify(body) : undefined,
    });
  } catch {
    throw new ApiError(0, "Impossible de joindre le serveur. Vérifiez votre connexion et que l'API est démarrée.");
  }

  if (res.ok && raw) return res.blob();
  if (res.status === 204) return null;

  const data = await res.json().catch(() => null);
  if (!res.ok) {
    // Jeton expiré ou invalide pendant une session : on déconnecte (F2).
    if (res.status === 401 && token && onUnauthorized && !path.startsWith('/auth/login')) onUnauthorized();
    throw new ApiError(res.status, data?.message || `Erreur ${res.status}`, data?.errors || []);
  }
  return data;
}

export const api = {
  get: (path, params) => request('GET', path, { params }),
  post: (path, body) => request('POST', path, { body }),
  put: (path, body) => request('PUT', path, { body }),
  delete: (path) => request('DELETE', path),
  download: (path) => request('GET', path, { raw: true }),
};
