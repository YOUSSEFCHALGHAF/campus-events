import * as authService from '../services/auth.service.js';

// POST /api/auth/register → 201 { token, user }
export async function register(req, res) {
  const result = await authService.register(req.body);
  res.status(201).json(result);
}

// POST /api/auth/login → 200 { token, user }
export async function login(req, res) {
  const result = await authService.login(req.body);
  res.json(result);
}

// GET /api/auth/me → 200 { user }
export async function me(req, res) {
  const user = await authService.getById(req.user.id);
  res.json({ user });
}
