import { Router } from 'express';
import * as events from '../controllers/event.controller.js';
import * as registrations from '../controllers/registration.controller.js';
import * as comments from '../controllers/comment.controller.js';
import { auth, optionalAuth } from '../middlewares/auth.js';
import { isOwnerOrAdmin } from '../middlewares/isOwnerOrAdmin.js';
import { validate, validateObjectId } from '../middlewares/validate.js';
import { asyncHandler } from '../utils/asyncHandler.js';
import {
  createEventSchema,
  updateEventSchema,
  listEventsQuery,
  commentSchema,
} from '../validators/schemas.js';

const router = Router();
const id = validateObjectId('id');

// Public (le jeton, s'il est présent, sert à calculer isRegistered / isOrganizer)
router.get('/', optionalAuth, validate({ query: listEventsQuery }), asyncHandler(events.list));
router.get('/:id', id, optionalAuth, asyncHandler(events.getById));

// Connecté
router.post('/', auth, validate({ body: createEventSchema }), asyncHandler(events.create));

// Organisateur ou administrateur — ordre : auth → id → droits → validation
router.put('/:id', auth, id, isOwnerOrAdmin, validate({ body: updateEventSchema }), asyncHandler(events.update));
router.delete('/:id', auth, id, isOwnerOrAdmin, asyncHandler(events.remove));
router.get('/:id/participants.csv', auth, id, isOwnerOrAdmin, asyncHandler(events.exportCsv));

// Inscriptions (F8)
router.post('/:id/registrations', auth, id, asyncHandler(registrations.register));
router.delete('/:id/registrations', auth, id, asyncHandler(registrations.unregister));

// Commentaires (F11)
router.get('/:id/comments', id, asyncHandler(comments.list));
router.post('/:id/comments', auth, id, validate({ body: commentSchema }), asyncHandler(comments.create));

export default router;
