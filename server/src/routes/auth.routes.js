import { Router } from 'express';
import * as ctrl from '../controllers/auth.controller.js';
import { auth } from '../middlewares/auth.js';
import { validate } from '../middlewares/validate.js';
import { asyncHandler } from '../utils/asyncHandler.js';
import { registerSchema, loginSchema } from '../validators/schemas.js';

const router = Router();

router.post('/register', validate({ body: registerSchema }), asyncHandler(ctrl.register));
router.post('/login', validate({ body: loginSchema }), asyncHandler(ctrl.login));
router.get('/me', auth, asyncHandler(ctrl.me));

export default router;
