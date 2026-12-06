import { Comment } from '../models/Comment.js';
import { Event } from '../models/Event.js';
import { ApiError } from '../utils/ApiError.js';

// F11 — commentaires d'un événement
export async function listForEvent(eventId) {
  const exists = await Event.exists({ _id: eventId });
  if (!exists) throw ApiError.notFound('Événement introuvable');
  return Comment.find({ event: eventId }).sort({ createdAt: 1 }).populate('author', 'name');
}

export async function create(eventId, authorId, text) {
  const exists = await Event.exists({ _id: eventId });
  if (!exists) throw ApiError.notFound('Événement introuvable');
  const comment = await Comment.create({ event: eventId, author: authorId, text });
  return comment.populate('author', 'name');
}

// RG11 — seul l'auteur (ou un administrateur) supprime un commentaire
export async function remove(commentId, user) {
  const comment = await Comment.findById(commentId);
  if (!comment) throw ApiError.notFound('Commentaire introuvable');
  if (String(comment.author) !== String(user.id) && user.role !== 'admin') {
    throw ApiError.forbidden('Vous ne pouvez supprimer que vos propres commentaires');
  }
  await comment.deleteOne();
}
