import { Router } from 'express';
import * as ctrl from '../controllers/comment.controller.js';
import { auth } from '../middlewares/auth.js';
import { validateObjectId } from '../middlewares/validate.js';
import { asyncHandler } from '../utils/asyncHandler.js';

const router = Router();

router.delete('/:id', auth, validateObjectId('id'), asyncHandler(ctrl.remove));

export default router;
