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

// F16 (bonus) : liste des inscrits au format CSV (ouvrable dans Excel)
const exportParticipants = asyncHandler(async (req, res) => {
  const csv = await eventService.participantsCsv(req.event);
  const fileName = `inscrits-${req.event.id}.csv`;
  res.set('Content-Type', 'text/csv; charset=utf-8');
  res.set('Content-Disposition', `attachment; filename="${fileName}"`);
  res.send('\uFEFF' + csv); // BOM : Excel affiche correctement les accents
});

module.exports = { list, getById, create, update, remove, exportParticipants };
