import * as registrationService from '../services/registration.service.js';
import * as eventService from '../services/event.service.js';
import * as userService from '../services/user.service.js';
import { serializeEvent } from '../utils/serializeEvent.js';

// GET /api/me/registrations → 200 [event]
export async function myRegistrations(req, res) {
  const events = await registrationService.listForUser(req.user.id);
  res.json(events.map((e) => serializeEvent(e, req.user.id)));
}

// GET /api/me/events → 200 [event + participants] (F9)
// L'organisateur voit le nom et l'email de ses inscrits.
export async function myEvents(req, res) {
  const events = await eventService.listByOrganizer(req.user.id);
  res.json(
    events.map((e) => ({
      ...serializeEvent(e, req.user.id),
      participants: e.participants.map((p) => ({ _id: p._id, name: p.name, email: p.email, field: p.field })),
    }))
  );
}

// PUT /api/me → 200 { user } (F12)
export async function updateProfile(req, res) {
  const user = await userService.updateProfile(req.user.id, req.body);
  res.json({ user });
}

// PUT /api/me/password → 204 (F12)
export async function changePassword(req, res) {
  await userService.changePassword(req.user.id, req.body.currentPassword, req.body.newPassword);
  res.status(204).end();
}
