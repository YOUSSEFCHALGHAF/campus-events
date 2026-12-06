import { User } from '../models/User.js';
import { ApiError } from '../utils/ApiError.js';

// F12 — modifier son profil (nom, filière)
export async function updateProfile(userId, data) {
  const user = await User.findByIdAndUpdate(userId, { $set: data }, { new: true, runValidators: true });
  if (!user) throw ApiError.notFound('Utilisateur introuvable');
  return user;
}

// F12 — changer de mot de passe (l'ancien est vérifié)
export async function changePassword(userId, currentPassword, newPassword) {
  const user = await User.findById(userId).select('+password');
  if (!user) throw ApiError.notFound('Utilisateur introuvable');
  if (!(await user.comparePassword(currentPassword))) {
    throw ApiError.unprocessable('Données invalides', [
      { field: 'currentPassword', message: 'Mot de passe actuel incorrect' },
    ]);
  }
  user.password = newPassword; // haché par le hook pre('save')
  await user.save();
}
