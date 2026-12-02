const jwt = require('jsonwebtoken');
const User = require('../models/User');
const ApiError = require('../utils/ApiError');
const { jwtSecret, jwtExpiresIn } = require('../config/env');

function signToken(user) {
  return jwt.sign({ id: user._id.toString(), role: user.role }, jwtSecret, { expiresIn: jwtExpiresIn });
}

async function register({ name, email, password, field }) {
  const exists = await User.exists({ email });
  if (exists) throw ApiError.conflict('Cet email est déjà utilisé');
  const user = await User.create({ name, email, password, field }); // le hook pre('save') hache le mot de passe
  return { token: signToken(user), user };
}

async function login({ email, password }) {
  // select('+password') : le champ est masqué par défaut (select: false)
  const user = await User.findOne({ email }).select('+password');
  // Même message si l'email est inconnu ou si le mot de passe est faux :
  // on ne révèle pas quels comptes existent.
  if (!user || !(await user.comparePassword(password))) {
    throw ApiError.unauthorized('Email ou mot de passe incorrect');
  }
  return { token: signToken(user), user };
}

async function getMe(userId) {
  const user = await User.findById(userId);
  if (!user) throw ApiError.unauthorized('Utilisateur introuvable : reconnectez-vous');
  return user;
}

module.exports = { register, login, getMe };
