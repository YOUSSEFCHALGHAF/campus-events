const { z } = require('zod');

const registerSchema = z.object({
  name: z.string({ required_error: 'Le nom est requis' }).trim().min(2, 'Le nom doit contenir au moins 2 caractères').max(80),
  email: z.string({ required_error: 'L’email est requis' }).trim().toLowerCase().email('Email invalide'),
  password: z.string({ required_error: 'Le mot de passe est requis' }).min(8, 'Le mot de passe doit contenir au moins 8 caractères'),
  field: z.string().trim().max(80).optional(),
});

const loginSchema = z.object({
  email: z.string({ required_error: 'L’email est requis' }).trim().toLowerCase().email('Email invalide'),
  password: z.string({ required_error: 'Le mot de passe est requis' }).min(1, 'Le mot de passe est requis'),
});

module.exports = { registerSchema, loginSchema };
