import { Router } from 'express';
import * as ctrl from '../controllers/me.controller.js';
import { auth } from '../middlewares/auth.js';
import { validate } from '../middlewares/validate.js';
import { asyncHandler } from '../utils/asyncHandler.js';
import { updateProfileSchema, changePasswordSchema } from '../validators/schemas.js';

const router = Router();

router.use(auth); // toutes les routes /api/me exigent un jeton

router.get('/registrations', asyncHandler(ctrl.myRegistrations));
router.get('/events', asyncHandler(ctrl.myEvents));
router.put('/', validate({ body: updateProfileSchema }), asyncHandler(ctrl.updateProfile));
router.put('/password', validate({ body: changePasswordSchema }), asyncHandler(ctrl.changePassword));

export default router;
