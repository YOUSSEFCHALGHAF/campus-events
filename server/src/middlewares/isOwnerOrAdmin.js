const Event = require('../models/Event');
const ApiError = require('../utils/ApiError');

// À placer APRÈS auth. Charge l'événement :id et vérifie que l'utilisateur
// connecté en est l'organisateur, ou qu'il est administrateur.
// Le contrôle est fait côté serveur : un appel direct depuis Postman est aussi refusé (403).
async function isOwnerOrAdmin(req, res, next) {
  try {
    const event = await Event.findById(req.params.id);
    if (!event) throw ApiError.notFound('Événement introuvable');

    const isOwner = event.organizer.toString() === req.user.id;
    const isAdmin = req.user.role === 'admin';
    if (!isOwner && !isAdmin) {
      throw ApiError.forbidden('Seul l’organisateur ou un administrateur peut modifier cet événement');
    }
    req.event = event; // évite de relire l'événement dans le contrôleur
    next();
  } catch (err) {
    next(err);
  }
}

module.exports = isOwnerOrAdmin;
