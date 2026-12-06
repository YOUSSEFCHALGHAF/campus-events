// Transforme un document Event en objet JSON pour l'API.
// - participantsCount et remainingSeats sont calculés (F3, F5)
// - la liste des participants n'est jamais exposée publiquement
// - isRegistered / isOrganizer aident le frontend à choisir les boutons
export function serializeEvent(event, currentUserId = null) {
  const e = typeof event.toObject === 'function' ? event.toObject() : event;
  const participants = e.participants || [];
  const ids = participants.map((p) => String(p._id ?? p));
  const organizerId = String(e.organizer?._id ?? e.organizer);

  const out = {
    _id: e._id,
    title: e.title,
    description: e.description,
    club: e.club,
    category: e.category,
    date: e.date,
    location: e.location,
    capacity: e.capacity,
    status: e.status,
    organizer:
      e.organizer && typeof e.organizer === 'object' && e.organizer.name
        ? { _id: e.organizer._id, name: e.organizer.name }
        : e.organizer,
    participantsCount: ids.length,
    remainingSeats: Math.max(e.capacity - ids.length, 0),
    isPast: new Date(e.date) <= new Date(),
    createdAt: e.createdAt,
    updatedAt: e.updatedAt,
  };

  if (currentUserId) {
    out.isRegistered = ids.includes(String(currentUserId));
    out.isOrganizer = organizerId === String(currentUserId);
  }
  return out;
}
