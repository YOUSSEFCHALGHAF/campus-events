const asyncHandler = require('../utils/asyncHandler');
const registrationService = require('../services/registration.service');
const Event = require('../models/Event');
const meService = require('../services/me.service');

// GET /api/me/registrations : mes inscriptions (F8)
const myRegistrations = asyncHandler(async (req, res) => {
  res.json(await registrationService.listForUser(req.user.id));
});

// GET /api/me/events : mes événements publiés avec la liste des inscrits (F9, souhaitée)
const myEvents = asyncHandler(async (req, res) => {
  const events = await Event.find({ organizer: req.user.id })
    .sort({ date: 1 })
    .populate('participants', 'name email field');
  res.json(events);
});

// PUT /api/me : modifier nom et filière (F12)
const updateProfile = asyncHandler(async (req, res) => {
  const user = await meService.updateProfile(req.user.id, req.body);
  res.json({ user });
});

// PUT /api/me/password : changer de mot de passe (F12)
const changePassword = asyncHandler(async (req, res) => {
  await meService.changePassword(req.user.id, req.body);
  res.status(204).end();
});

module.exports = { myRegistrations, myEvents, updateProfile, changePassword };
