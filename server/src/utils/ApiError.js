// Erreur « métier » qui porte un code HTTP précis.
// Le middleware errorHandler la transforme en réponse JSON.
class ApiError extends Error {
  constructor(statusCode, message, errors = undefined) {
    super(message);
    this.statusCode = statusCode;
    this.errors = errors;
  }

  static badRequest(msg = 'Requête invalide', errors) { return new ApiError(400, msg, errors); }
  static unauthorized(msg = 'Authentification requise') { return new ApiError(401, msg); }
  static forbidden(msg = 'Action non autorisée') { return new ApiError(403, msg); }
  static notFound(msg = 'Ressource introuvable') { return new ApiError(404, msg); }
  static conflict(msg = 'Conflit') { return new ApiError(409, msg); }
  static unprocessable(msg = 'Données invalides', errors) { return new ApiError(422, msg, errors); }
}

module.exports = ApiError;
