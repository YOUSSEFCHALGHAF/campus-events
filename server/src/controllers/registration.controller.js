const asyncHandler = require('../utils/asyncHandler');
const registrationService = require('../services/registration.service');

const register = asyncHandler(async (req, res) => {
  const event = await registrationService.register(req.params.id, req.user.id);
  res.status(201).json(event);
});

const unregister = asyncHandler(async (req, res) => {
  await registrationService.unregister(req.params.id, req.user.id);
  res.status(204).end();
});

module.exports = { register, unregister };
