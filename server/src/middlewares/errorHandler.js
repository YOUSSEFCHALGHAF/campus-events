const mongoose = require('mongoose');
const ApiError = require('../utils/ApiError');

// Route inconnue -> 404
function notFound(req, res, next) {
  next(ApiError.notFound(`Route introuvable : ${req.method} ${req.originalUrl}`));
}

// Middleware d'erreurs centralisé : TOUTES les erreurs finissent ici.
// Format de réponse unique : { message, errors? }
// eslint-disable-next-line no-unused-vars
function errorHandler(err, req, res, next) {
  let status = err.statusCode || 500;
  let message = err.message || 'Erreur interne du serveur';
  let errors = err.errors;

  // Id MongoDB mal formé (ex. /api/events/123) -> 400
  if (err instanceof mongoose.Error.CastError) {
    status = 400;
    message = `Identifiant invalide : ${err.value}`;
    errors = undefined;
  }
  // Validation Mongoose (filet de sécurité derrière Zod) -> 422
  if (err instanceof mongoose.Error.ValidationError) {
    status = 422;
    message = 'Données invalides';
    errors = Object.values(err.errors).map((e) => ({ field: e.path, message: e.message }));
  }
  // Index unique violé (ex. email déjà utilisé) -> 409
  if (err.code === 11000) {
    status = 409;
    const field = Object.keys(err.keyValue || {})[0] || 'champ';
    message = field === 'email' ? 'Cet email est déjà utilisé' : `Valeur déjà utilisée : ${field}`;
    errors = undefined;
  }
  // JSON mal formé dans le corps de la requête -> 400
  if (err.type === 'entity.parse.failed') {
    status = 400;
    message = 'JSON invalide dans le corps de la requête';
  }

  if (status === 500) console.error(err);
  const body = { message: status === 500 ? 'Erreur interne du serveur' : message };
  if (errors) body.errors = errors;
  res.status(status).json(body);
}

module.exports = { notFound, errorHandler };
