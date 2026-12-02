const router = require('express').Router();
const validate = require('../middlewares/validate');
const auth = require('../middlewares/auth');
const ctrl = require('../controllers/auth.controller');
const { registerSchema, loginSchema } = require('../validators/auth.validator');

router.post('/register', validate(registerSchema), ctrl.register); // 201, 409, 422
router.post('/login', validate(loginSchema), ctrl.login);          // 200, 401, 422
router.get('/me', auth, ctrl.me);                                  // 200, 401

module.exports = router;
