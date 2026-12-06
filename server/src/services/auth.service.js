import jwt from 'jsonwebtoken';
import { User } from '../models/User.js';
import { env } from '../config/env.js';
import { ApiError } from '../utils/ApiError.js';

function signToken(user) {
  return jwt.sign({ sub: String(user._id), role: user.role }, env.jwtSecret, {
    expiresIn: env.jwtExpiresIn,
  });
}

// F1 — Inscription : email unique (RG1), mot de passe haché par le modèle (RG2)
export async function register({ name, email, password, field }) {
  const exists = await User.exists({ email });
  if (exists) throw ApiError.conflict('Cet email est déjà utilisé');
  const user = await User.create({ name, email, password, field });
  return { token: signToken(user), user: user.toJSON() };
}

// F1 — Connexion : même message pour email inconnu et mot de passe faux
export async function login({ email, password }) {
  const user = await User.findOne({ email }).select('+password');
  if (!user || !(await user.comparePassword(password))) {
    throw ApiError.unauthorized('Email ou mot de passe incorrect');
  }
  return { token: signToken(user), user: user.toJSON() };
}

export async function getById(id) {
  const user = await User.findById(id);
  if (!user) throw ApiError.unauthorized('Utilisateur introuvable');
  return user;
}
