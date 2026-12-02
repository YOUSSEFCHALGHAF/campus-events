const User = require('../models/User');
const ApiError = require('../utils/ApiError');

// F12 : modifier nom et filière
async function updateProfile(userId, data) {
  const user = await User.findById(userId);
  if (!user) throw ApiError.unauthorized('Utilisateur introuvable : reconnectez-vous');
  user.set(data);
  await user.save();
  return user;
}

// F12 : changer de mot de passe (l'ancien est vérifié)
async function changePassword(userId, { currentPassword, newPassword }) {
  const user = await User.findById(userId).select('+password');
  if (!user) throw ApiError.unauthorized('Utilisateur introuvable : reconnectez-vous');
  if (!(await user.comparePassword(currentPassword))) {
    throw ApiError.unprocessable('Données invalides', [{ field: 'currentPassword', message: 'Mot de passe actuel incorrect' }]);
  }
  user.password = newPassword; // le hook pre('save') le hache
  await user.save();
}

module.exports = { updateProfile, changePassword };
