import * as commentService from '../services/comment.service.js';

// GET /api/events/:id/comments → 200 [comment]
export async function list(req, res) {
  res.json(await commentService.listForEvent(req.params.id));
}

// POST /api/events/:id/comments → 201 comment
export async function create(req, res) {
  const comment = await commentService.create(req.params.id, req.user.id, req.body.text);
  res.status(201).json(comment);
}

// DELETE /api/comments/:id → 204 | 403 | 404
export async function remove(req, res) {
  await commentService.remove(req.params.id, req.user);
  res.status(204).end();
}
