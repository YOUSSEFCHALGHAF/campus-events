import { Event } from '../models/Event.js';
import { Comment } from '../models/Comment.js';
import { ApiError } from '../utils/ApiError.js';

const escapeRegex = (s) => s.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');

// F3 + F4 + F10 — événements à venir, publiés, triés par date,
// filtrés côté API (mot-clé dans le titre, catégorie) et paginés.
export async function list({ q, category, page, limit }) {
  const filter = { status: 'published', date: { $gt: new Date() } };
  if (q) filter.title = { $regex: escapeRegex(q), $options: 'i' };
  if (category) filter.category = category;

  const [items, total] = await Promise.all([
    Event.find(filter).sort({ date: 1 }).skip((page - 1) * limit).limit(limit).populate('organizer', 'name'),
    Event.countDocuments(filter),
  ]);
  return { items, page, limit, total, totalPages: Math.max(Math.ceil(total / limit), 1) };
}

// F5 — détail
export async function getById(id) {
  const event = await Event.findById(id).populate('organizer', 'name');
  if (!event) throw ApiError.notFound('Événement introuvable');
  return event;
}

// F6 — publication : l'organisateur est l'utilisateur du jeton, jamais le client
export async function create(data, organizerId) {
  const event = await Event.create({ ...data, organizer: organizerId, participants: [] });
  return event.populate('organizer', 'name');
}

// F7 — modification. RG8 : la capacité ne descend pas sous le nombre d'inscrits.
// La condition est dans la requête elle-même pour rester correcte même
// si une inscription arrive en même temps.
export async function update(event, data) {
  const filter = { _id: event._id };
  if (data.capacity !== undefined) {
    filter.$expr = { $lte: [{ $size: '$participants' }, data.capacity] };
  }
  const updated = await Event.findOneAndUpdate(filter, { $set: data }, { new: true, runValidators: true })
    .populate('organizer', 'name');
  if (!updated) {
    throw ApiError.conflict("La capacité ne peut pas être inférieure au nombre d'inscrits");
  }
  return updated;
}

// F7 — suppression (et ses commentaires)
export async function remove(event) {
  await Promise.all([Event.deleteOne({ _id: event._id }), Comment.deleteMany({ event: event._id })]);
}

// F9 — mes événements publiés, avec la liste des inscrits (nom, email)
export async function listByOrganizer(userId) {
  return Event.find({ organizer: userId })
    .sort({ date: 1 })
    .populate('organizer', 'name')
    .populate('participants', 'name email field');
}

// F16 (bonus) — export CSV des inscrits
export async function participantsCsv(event) {
  await event.populate('participants', 'name email field');
  const esc = (v = '') => `"${String(v).replace(/"/g, '""')}"`;
  const lines = [['Nom', 'Email', 'Filière'].map(esc).join(';')];
  for (const p of event.participants) lines.push([p.name, p.email, p.field].map(esc).join(';'));
  return '﻿' + lines.join('\r\n'); // BOM : accents corrects dans Excel
}
