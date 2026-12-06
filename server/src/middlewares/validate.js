import mongoose from 'mongoose';
import { ApiError } from '../utils/ApiError.js';

// Valide req.body / req.query avec des schémas Zod (NF-S6).
// En cas d'échec : 422 avec la liste des champs fautifs.
// En cas de succès : remplace les données par la version nettoyée (types convertis).
export const validate = (schemas) => (req, res, next) => {
  const errors = [];
  for (const key of ['body', 'query']) {
    if (!schemas[key]) continue;
    const result = schemas[key].safeParse(req[key] ?? {});
    if (result.success) {
      if (key === 'query') {
        // req.query est un getter en Express 5 : on stocke à part par sécurité
        req.validatedQuery = result.data;
      } else {
        req[key] = result.data;
      }
    } else {
      for (const issue of result.error.issues) {
        errors.push({ field: issue.path.join('.') || key, message: issue.message });
      }
    }
  }
  if (errors.length) return next(ApiError.unprocessable('Données invalides', errors));
  next();
};

// Un id MongoDB mal formé → 400 (et non une erreur 500 de Mongoose)
export const validateObjectId = (param = 'id') => (req, res, next) => {
  if (!mongoose.isValidObjectId(req.params[param])) {
    return next(ApiError.badRequest('Identifiant invalide'));
  }
  next();
};
