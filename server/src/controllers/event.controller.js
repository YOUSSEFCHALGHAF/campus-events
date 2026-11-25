const asyncHandler = require('../utils/asyncHandler');
const eventService = require('../services/event.service');

const list = asyncHandler(async (req, res) => {
  res.json(await eventService.list(req.validatedQuery));
});

const getById = asyncHandler(async (req, res) => {
  res.json(await eventService.getById(req.params.id));
});

const create = asyncHandler(async (req, res) => {
  const event = await eventService.create(req.body, req.user.id);
  res.status(201).json(event);
});

const update = asyncHandler(async (req, res) => {
  res.json(await eventService.update(req.event, req.body));
});

const remove = asyncHandler(async (req, res) => {
  await eventService.remove(req.event);
  res.status(204).end();
});

module.exports = { list, getById, create, update, remove };