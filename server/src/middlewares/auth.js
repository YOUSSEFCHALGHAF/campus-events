const jwt = require('jsonwebtoken');
const { jwtSecret } = require('../config/env');
const ApiError = require('../utils/ApiError');

// Vérifie l'en-tête "Authorization: Bearer <token>".
// Si le jeton est valide, ajoute req.user = { id, role } puis passe à la suite.
function auth(req, res, next) {
  const header = req.headers.authorization || '';
  const [scheme, token] = header.split(' ');
  if (scheme !== 'Bearer' || !token) {
    return next(ApiError.unauthorized('Jeton manquant : connectez-vous'));
  }
  try {
    const payload = jwt.verify(token, jwtSecret);
    req.user = { id: payload.id, role: payload.role };
    next();
  } catch (e) {
    const msg = e.name === 'TokenExpiredError' ? 'Session expirée : reconnectez-vous' : 'Jeton invalide';
    next(ApiError.unauthorized(msg));
  }
}

module.exports = auth;
