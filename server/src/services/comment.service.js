const mongoose = require('mongoose');
const Comment = require('../models/Comment');
const Event = require('../models/Event');
const ApiError = require('../utils/ApiError');

async function listForEvent(eventId) {
  if (!mongoose.isValidObjectId(eventId)) throw ApiError.badRequest(`Identifiant invalide : ${eventId}`);
  return Comment.find({ event: eventId }).sort({ createdAt: 1 }).populate('author', 'name');
}

async function create(eventId, userId, text) {
  if (!mongoose.isValidObjectId(eventId)) throw ApiError.badRequest(`Identifiant invalide : ${eventId}`);
  const exists = await Event.exists({ _id: eventId });
  if (!exists) throw ApiError.notFound('Événement introuvable');
  const comment = await Comment.create({ event: eventId, author: userId, text });
  return comment.populate('author', 'name');
}

// Seul l'auteur (ou un administrateur) peut supprimer un commentaire.
async function remove(commentId, user) {
  if (!mongoose.isValidObjectId(commentId)) throw ApiError.badRequest(`Identifiant invalide : ${commentId}`);
  const comment = await Comment.findById(commentId);
  if (!comment) throw ApiError.notFound('Commentaire introuvable');
  if (comment.author.toString() !== user.id && user.role !== 'admin') {
    throw ApiError.forbidden('Vous ne pouvez supprimer que vos propres commentaires');
  }
  await comment.deleteOne();
}

module.exports = { listForEvent, create, remove };
