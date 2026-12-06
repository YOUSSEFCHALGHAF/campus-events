import jwt from 'jsonwebtoken';
import { env } from '../config/env.js';
import { ApiError } from '../utils/ApiError.js';

function readToken(req) {
  const header = req.headers.authorization || '';
  const [scheme, token] = header.split(' ');
  return scheme === 'Bearer' && token ? token : null;
}

// Route réservée : jeton obligatoire, sinon 401.
// Place req.user = { id, role } pour la suite de la chaîne.
export function auth(req, res, next) {
  const token = readToken(req);
  if (!token) return next(ApiError.unauthorized('Jeton manquant'));
  try {
    const payload = jwt.verify(token, env.jwtSecret);
    req.user = { id: payload.sub, role: payload.role };
    return next();
  } catch {
    return next(ApiError.unauthorized('Jeton invalide ou expiré'));
  }
}

// Route publique qui adapte sa réponse si l'utilisateur est connecté
// (ex. détail d'un événement : isRegistered). Un jeton invalide est ignoré.
export function optionalAuth(req, res, next) {
  const token = readToken(req);
  if (token) {
    try {
      const payload = jwt.verify(token, env.jwtSecret);
      req.user = { id: payload.sub, role: payload.role };
    } catch {
      /* visiteur */
    }
  }
  next();
}
