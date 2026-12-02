const { z } = require('zod');

// F12 : modifier son profil (au moins un champ)
const profileSchema = z
  .object({
    name: z.string().trim().min(2, 'Le nom doit contenir au moins 2 caractères').max(80),
    field: z.string().trim().max(80),
  })
  .partial()
  .refine((d) => Object.keys(d).length > 0, { message: 'Aucun champ à modifier' });

// F12 : changer de mot de passe
const passwordSchema = z.object({
  currentPassword: z.string({ required_error: 'Le mot de passe actuel est requis' }).min(1, 'Le mot de passe actuel est requis'),
  newPassword: z.string({ required_error: 'Le nouveau mot de passe est requis' }).min(8, 'Le mot de passe doit contenir au moins 8 caractères'),
});

module.exports = { profileSchema, passwordSchema };
