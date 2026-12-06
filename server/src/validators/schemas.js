import { z } from 'zod';
import { CATEGORIES, STATUSES } from '../models/Event.js';

// ---------- Authentification (F1) ----------
export const registerSchema = z.object({
  name: z.string({ required_error: 'Le nom est requis' }).trim().min(2, 'Le nom doit contenir au moins 2 caractères').max(80),
  email: z.string({ required_error: "L'email est requis" }).trim().toLowerCase().email('Email invalide'),
  password: z.string({ required_error: 'Le mot de passe est requis' }).min(8, 'Le mot de passe doit contenir au moins 8 caractères'),
  field: z.string().trim().max(80).optional(),
});

export const loginSchema = z.object({
  email: z.string({ required_error: "L'email est requis" }).trim().toLowerCase().email('Email invalide'),
  password: z.string({ required_error: 'Le mot de passe est requis' }).min(1, 'Le mot de passe est requis'),
});

// ---------- Événements (F3, F4, F6, F7, F10) ----------
const futureDate = z.coerce
  .date({ errorMap: () => ({ message: 'Date invalide' }) })
  .refine((d) => d.getTime() > Date.now(), { message: 'La date doit être dans le futur' });

const eventFields = {
  title: z.string({ required_error: 'Le titre est requis' }).trim()
    .min(3, 'Le titre doit contenir entre 3 et 100 caractères')
    .max(100, 'Le titre doit contenir entre 3 et 100 caractères'),
  description: z.string({ required_error: 'La description est requise' }).trim().min(1, 'La description est requise'),
  club: z.string({ required_error: 'Le club est requis' }).trim().min(1, 'Le club est requis'),
  category: z.enum(CATEGORIES, { errorMap: () => ({ message: 'Catégorie : sport, culture, sciences ou autre' }) }),
  date: futureDate,
  location: z.string({ required_error: 'Le lieu est requis' }).trim().min(1, 'Le lieu est requis'),
  capacity: z.coerce.number({ invalid_type_error: 'La capacité doit être un nombre' })
    .int('La capacité doit être un entier')
    .min(1, 'La capacité doit être au moins 1'),
};

export const createEventSchema = z.object(eventFields).strict();

export const updateEventSchema = z
  .object({ ...eventFields, status: z.enum(STATUSES) })
  .partial()
  .strict()
  .refine((data) => Object.keys(data).length > 0, { message: 'Aucun champ à modifier' });

export const listEventsQuery = z.object({
  q: z.string().trim().max(100).optional(),
  category: z.enum(CATEGORIES, { errorMap: () => ({ message: 'Catégorie inconnue' }) }).optional(),
  page: z.coerce.number().int().min(1).default(1),
  limit: z.coerce.number().int().min(1).max(50).default(9),
});

// ---------- Commentaires (F11) ----------
export const commentSchema = z.object({
  text: z.string({ required_error: 'Le commentaire est vide' }).trim()
    .min(1, 'Le commentaire est vide')
    .max(500, 'Le commentaire ne doit pas dépasser 500 caractères'),
});

// ---------- Profil (F12) ----------
export const updateProfileSchema = z
  .object({
    name: z.string().trim().min(2, 'Le nom doit contenir au moins 2 caractères').max(80).optional(),
    field: z.string().trim().max(80).optional(),
  })
  .strict()
  .refine((data) => Object.keys(data).length > 0, { message: 'Aucun champ à modifier' });

export const changePasswordSchema = z.object({
  currentPassword: z.string({ required_error: 'Le mot de passe actuel est requis' }).min(1, 'Le mot de passe actuel est requis'),
  newPassword: z.string({ required_error: 'Le nouveau mot de passe est requis' }).min(8, 'Le nouveau mot de passe doit contenir au moins 8 caractères'),
});
