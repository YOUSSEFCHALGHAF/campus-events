import * as eventService from '../services/event.service.js';
import { serializeEvent } from '../utils/serializeEvent.js';

// GET /api/events?q=&category=&page=&limit= → 200 { items, page, limit, total, totalPages }
export async function list(req, res) {
  const result = await eventService.list(req.validatedQuery);
  res.json({ ...result, items: result.items.map((e) => serializeEvent(e, req.user?.id)) });
}

// GET /api/events/:id → 200 event | 404
export async function getById(req, res) {
  const event = await eventService.getById(req.params.id);
  res.json(serializeEvent(event, req.user?.id));
}

// POST /api/events → 201 event | 422
export async function create(req, res) {
  const event = await eventService.create(req.body, req.user.id);
  res.status(201).json(serializeEvent(event, req.user.id));
}

// PUT /api/events/:id → 200 event | 403 | 404 | 409 | 422
export async function update(req, res) {
  const event = await eventService.update(req.event, req.body);
  res.json(serializeEvent(event, req.user.id));
}

// DELETE /api/events/:id → 204 | 403 | 404
export async function remove(req, res) {
  await eventService.remove(req.event);
  res.status(204).end();
}

// GET /api/events/:id/participants.csv → fichier CSV (bonus F16)
export async function exportCsv(req, res) {
  const csv = await eventService.participantsCsv(req.event);
  res.setHeader('Content-Type', 'text/csv; charset=utf-8');
  res.setHeader('Content-Disposition', `attachment; filename="inscrits-${req.event._id}.csv"`);
  res.send(csv);
}
