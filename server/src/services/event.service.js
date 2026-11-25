const Event = require('../models/Event');
const ApiError = require('../utils/ApiError');

// Échappe les caractères spéciaux pour utiliser le mot-clé dans une RegExp sans risque.
const escapeRegex = (s) => s.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');

// F3 + F4 (+ F10) : événements à venir, publiés, filtrés et paginés CÔTÉ API.
async function list({ q, category, page, limit }) {
  const filter = { date: { $gte: new Date() }, status: 'published' };
  if (q) filter.title = { $regex: escapeRegex(q), $options: 'i' }; // recherche insensible à la casse
  if (category) filter.category = category;

  const [total, items] = await Promise.all([
    Event.countDocuments(filter),
    Event.find(filter)
      .sort({ date: 1 })               // du plus proche au plus lointain
      .skip((page - 1) * limit)
      .limit(limit)
      .populate('organizer', 'name'),
  ]);

  return { items, page, limit, total, totalPages: Math.max(1, Math.ceil(total / limit)) };
}

// F5 : détail
async function getById(id) {
  const event = await Event.findById(id).populate('organizer', 'name');
  if (!event) throw ApiError.notFound('Événement introuvable');
  return event;
}

// F6 : publication. L'organisateur est TOUJOURS l'utilisateur du jeton.
async function create(data, organizerId) {
  const event = await Event.create({ ...data, organizer: organizerId });
  return event.populate('organizer', 'name');
}

// F7 : modification. `event` a déjà été chargé et contrôlé par isOwnerOrAdmin.
async function update(event, data) {
  if (data.capacity !== undefined && data.capacity < event.participants.length) {
    throw ApiError.conflict(
      `La capacité ne peut pas être inférieure au nombre d’inscrits actuel (${event.participants.length})`
    );
  }
  event.set(data);
  await event.save();
  return event.populate('organizer', 'name');
}

// F7 : suppression
async function remove(event) {
  await event.deleteOne();
}

module.exports = { list, getById, create, update, remove };