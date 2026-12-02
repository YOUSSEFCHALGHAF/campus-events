const asyncHandler = require('../utils/asyncHandler');
const commentService = require('../services/comment.service');

const list = asyncHandler(async (req, res) => {
  res.json(await commentService.listForEvent(req.params.id));
});

const create = asyncHandler(async (req, res) => {
  const comment = await commentService.create(req.params.id, req.user.id, req.body.text);
  res.status(201).json(comment);
});

const remove = asyncHandler(async (req, res) => {
  await commentService.remove(req.params.id, req.user);
  res.status(204).end();
});

module.exports = { list, create, remove };
