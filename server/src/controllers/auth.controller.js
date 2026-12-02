const asyncHandler = require('../utils/asyncHandler');
const authService = require('../services/auth.service');

// Le contrôleur ne contient pas de logique métier :
// il lit la requête, appelle le service et choisit le code HTTP.
const register = asyncHandler(async (req, res) => {
  const result = await authService.register(req.body);
  res.status(201).json(result);
});

const login = asyncHandler(async (req, res) => {
  const result = await authService.login(req.body);
  res.status(200).json(result);
});

const me = asyncHandler(async (req, res) => {
  const user = await authService.getMe(req.user.id);
  res.json({ user });
});

module.exports = { register, login, me };
