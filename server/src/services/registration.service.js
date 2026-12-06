import { Event } from '../models/Event.js';
import { ApiError } from '../utils/ApiError.js';

// F8 — inscription avec LA RÈGLE DES PLACES (RG5, RG6, RG7).
//
// La vérification et l'écriture se font en UNE SEULE opération MongoDB
// (findOneAndUpdate). MongoDB applique les mises à jour d'un même document
// l'une après l'autre : si deux étudiants cliquent en même temps sur la
// dernière place, la seconde requête ne correspond plus au filtre
// (size(participants) < capacity devient faux) et reçoit null → 409.
// Lire l'événement, tester en JavaScript puis enregistrer laisserait passer
// les deux inscriptions (race condition).
export async function register(eventId, userId) {
  const updated = await Event.findOneAndUpdate(
    {
      _id: eventId,
      status: 'published',                                       // RG7 : pas annulé
      date: { $gt: new Date() },                                 // RG7 : pas passé
      participants: { $ne: userId },                             // RG6 : pas déjà inscrit
      $expr: { $lt: [{ $size: '$participants' }, '$capacity'] }, // RG5 : place libre
    },
    { $addToSet: { participants: userId } },
    { new: true }
  ).populate('organizer', 'name');

  if (updated) return updated;

  // Rien n'a été modifié : on relit l'événement pour donner la bonne raison.
  const event = await Event.findById(eventId);
  if (!event) throw ApiError.notFound('Événement introuvable');
  if (event.participants.some((p) => String(p) === String(userId))) {
    throw ApiError.conflict('Vous êtes déjà inscrit à cet événement');
  }
  if (event.status === 'cancelled') throw ApiError.conflict('Cet événement a été annulé');
  if (event.date <= new Date()) throw ApiError.conflict('Cet événement est déjà passé');
  throw ApiError.conflict('Événement complet');
}

// F8 — désinscription : $pull retire l'utilisateur, la place est libérée.
export async function unregister(eventId, userId) {
  const event = await Event.findOneAndUpdate(
    { _id: eventId, participants: userId },
    { $pull: { participants: userId } },
    { new: true }
  );
  if (event) return;
  const exists = await Event.exists({ _id: eventId });
  if (!exists) throw ApiError.notFound('Événement introuvable');
  throw ApiError.notFound("Vous n'êtes pas inscrit à cet événement");
}

// F8 — page « Mes inscriptions »
export async function listForUser(userId) {
  return Event.find({ participants: userId }).sort({ date: 1 }).populate('organizer', 'name');
}
