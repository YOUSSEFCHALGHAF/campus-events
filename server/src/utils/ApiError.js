// Erreur métier portant un code HTTP. Levée dans les services,
// traduite en réponse JSON par le middleware errorHandler.
export class ApiError extends Error {
  constructor(statusCode, message, errors = undefined) {
    super(message);
    this.name = 'ApiError';
    this.statusCode = statusCode;
    this.errors = errors;
  }

  static badRequest(message = 'Requête invalide') { return new ApiError(400, message); }
  static unauthorized(message = 'Authentification requise') { return new ApiError(401, message); }
  static forbidden(message = 'Action non autorisée') { return new ApiError(403, message); }
  static notFound(message = 'Ressource introuvable') { return new ApiError(404, message); }
  static conflict(message = 'Conflit') { return new ApiError(409, message); }
  static unprocessable(message = 'Données invalides', errors = []) { return new ApiError(422, message, errors); }
}
