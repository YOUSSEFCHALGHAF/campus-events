const { z } = require('zod');
const { CATEGORIES } = require('../models/Event');

const futureDate = z.coerce
  .date({ errorMap: () => ({ message: 'Date invalide (format attendu : 2026-12-05T14:00)' }) })
  .refine((d) => d.getTime() > Date.now(), { message: 'La date doit être dans le futur' });

const eventFields = {
  title: z.string({ required_error: 'Le titre est requis' }).trim()
    .min(3, 'Le titre doit contenir au moins 3 caractères')
    .max(100, 'Le titre doit contenir au plus 100 caractères'),
  description: z.string({ required_error: 'La description est requise' }).trim().min(1, 'La description est requise'),
  club: z.string({ required_error: 'Le club est requis' }).trim().min(1, 'Le club est requis'),
  category: z.enum(CATEGORIES, { errorMap: () => ({ message: `Catégorie invalide (${CATEGORIES.join(', ')})` }) }),
  date: futureDate,
  location: z.string({ required_error: 'Le lieu est requis' }).trim().min(1, 'Le lieu est requis'),
  capacity: z.coerce.number({ invalid_type_error: 'La capacité doit être un nombre' })
    .int('La capacité doit être un nombre entier')
    .min(1, 'La capacité doit être d’au moins 1'),
};

// Création : tous les champs sont obligatoires.
// Les champs inconnus (organizer, participants…) sont ignorés : le client ne peut pas les imposer.
const createEventSchema = z.object(eventFields);

// Modification : tous les champs deviennent optionnels, + le statut (pour annuler un événement).
const updateEventSchema = z
  .object({ ...eventFields, status: z.enum(['published', 'cancelled']) })
  .partial()
  .refine((data) => Object.keys(data).length > 0, { message: 'Aucun champ à modifier' });

// Paramètres de la liste : ?q=&category=&page=&limit=
const listQuerySchema = z.object({
  q: z.string().trim().max(100, 'Mot-clé trop long (100 caractères maximum)').optional(),
  category: z.enum(CATEGORIES, { errorMap: () => ({ message: `Catégorie invalide (${CATEGORIES.join(', ')})` }) }).optional(),
  page: z.coerce.number().int().min(1, 'La page doit être supérieure ou égale à 1').default(1),
  limit: z.coerce.number().int().min(1, 'limit doit être entre 1 et 50').max(50, 'limit doit être entre 1 et 50').default(12),
});

module.exports = { createEventSchema, updateEventSchema, listQuerySchema };
