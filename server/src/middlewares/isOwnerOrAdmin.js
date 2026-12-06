import { Event } from '../models/Event.js';
import { ApiError } from '../utils/ApiError.js';
import { asyncHandler } from '../utils/asyncHandler.js';

// Contrôle des droits CÔTÉ SERVEUR (RG9, NF-S4) :
// seul l'organisateur de l'événement ou un administrateur peut continuer.
// À placer après auth et validateObjectId. Place l'événement dans req.event.
export const isOwnerOrAdmin = asyncHandler(async (req, res, next) => {
  const event = await Event.findById(req.params.id);
  if (!event) throw ApiError.notFound('Événement introuvable');

  const isOwner = String(event.organizer) === String(req.user.id);
  const isAdmin = req.user.role === 'admin';
  if (!isOwner && !isAdmin) {
    throw ApiError.forbidden("Vous n'êtes pas l'organisateur de cet événement");
  }
  req.event = event;
  next();
});
