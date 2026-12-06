import * as registrationService from '../services/registration.service.js';
import { serializeEvent } from '../utils/serializeEvent.js';

// POST /api/events/:id/registrations → 201 event | 404 | 409
export async function register(req, res) {
  const event = await registrationService.register(req.params.id, req.user.id);
  res.status(201).json(serializeEvent(event, req.user.id));
}

// DELETE /api/events/:id/registrations → 204 | 404
export async function unregister(req, res) {
  await registrationService.unregister(req.params.id, req.user.id);
  res.status(204).end();
}
