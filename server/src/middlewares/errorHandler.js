import mongoose from 'mongoose';
import { ApiError } from '../utils/ApiError.js';
import { env } from '../config/env.js';

// Middleware d'erreurs centralisé (NF-Q2).
// Toutes les erreurs ont le même format : { message, errors? }
// eslint-disable-next-line no-unused-vars
export function errorHandler(err, req, res, next) {
  // 1. Erreurs métier levées volontairement
  if (err instanceof ApiError) {
    const body = { message: err.message };
    if (err.errors) body.errors = err.errors;
    return res.status(err.statusCode).json(body);
  }

  // 2. Validation Mongoose (filet de sécurité derrière Zod) → 422
  if (err instanceof mongoose.Error.ValidationError) {
    const errors = Object.values(err.errors).map((e) => ({ field: e.path, message: e.message }));
    return res.status(422).json({ message: 'Données invalides', errors });
  }

  // 3. Id mal formé → 400
  if (err instanceof mongoose.Error.CastError) {
    return res.status(400).json({ message: `Valeur invalide pour ${err.path}` });
  }

  // 4. Clé unique en double (ex. email) → 409
  if (err?.code === 11000) {
    const field = Object.keys(err.keyValue || {})[0] || 'champ';
    return res.status(409).json({ message: `${field} déjà utilisé` });
  }

  // 5. JSON mal formé dans le corps de la requête → 400
  if (err?.type === 'entity.parse.failed') {
    return res.status(400).json({ message: 'JSON invalide' });
  }

  // 6. Erreur inattendue → 500 (détail seulement en développement)
  if (env.nodeEnv !== 'test') console.error(err);
  return res.status(500).json({
    message: 'Erreur interne du serveur',
    ...(env.nodeEnv === 'development' ? { detail: err.message } : {}),
  });
}
