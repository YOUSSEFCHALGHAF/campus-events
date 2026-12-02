const mongoose = require('mongoose');
const Event = require('../models/Event');
const ApiError = require('../utils/ApiError');

// F8 : s'inscrire à un événement — LA RÈGLE DES PLACES.
// Vérification et écriture se font en UNE SEULE opération MongoDB (atomique) :
// si deux étudiants cliquent en même temps sur la dernière place,
// MongoDB applique les deux mises à jour l'une après l'autre sur le document,
// et la seconde ne correspond plus au filtre -> null -> 409.
async function register(eventId, userId) {
  if (!mongoose.isValidObjectId(eventId)) throw ApiError.badRequest(`Identifiant invalide : ${eventId}`);

  const updated = await Event.findOneAndUpdate(
    {
      _id: eventId,
      status: 'published',                                       // pas annulé
      date: { $gt: new Date() },                                 // pas passé
      participants: { $ne: userId },                             // pas déjà inscrit
      $expr: { $lt: [{ $size: '$participants' }, '$capacity'] }, // il reste une place
    },
    { $addToSet: { participants: userId } },                     // ajoute l'id s'il n'y est pas déjà
    { new: true }                                                // renvoie le document APRÈS la mise à jour
  ).populate('organizer', 'name');

  if (updated) return updated;

  // La mise à jour n'a rien trouvé : on relit l'événement pour donner la bonne raison.
  const event = await Event.findById(eventId);
  if (!event) throw ApiError.notFound('Événement introuvable');
  if (event.status === 'cancelled') throw ApiError.conflict('Cet événement a été annulé');
  if (event.date <= new Date()) throw ApiError.conflict('Cet événement est déjà passé');
  if (event.participants.some((p) => p.toString() === userId)) throw ApiError.conflict('Vous êtes déjà inscrit à cet événement');
  if (event.participants.length >= event.capacity) throw ApiError.conflict('Événement complet');
  throw ApiError.conflict('Inscription impossible, réessayez');
}

// F8 : se désinscrire. $pull retire l'id du tableau (rien ne change s'il n'y était pas).
async function unregister(eventId, userId) {
  if (!mongoose.isValidObjectId(eventId)) throw ApiError.badRequest(`Identifiant invalide : ${eventId}`);
  const event = await Event.findByIdAndUpdate(eventId, { $pull: { participants: userId } });
  if (!event) throw ApiError.notFound('Événement introuvable');
}

// Page « Mes inscriptions » : les événements dont je fais partie des participants.
async function listForUser(userId) {
  return Event.find({ participants: userId }).sort({ date: 1 }).populate('organizer', 'name');
}

module.exports = { register, unregister, listForUser };
