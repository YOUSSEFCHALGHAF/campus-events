const router = require('express').Router();
const auth = require('../middlewares/auth');
const validate = require('../middlewares/validate');
const ctrl = require('../controllers/me.controller');
const { profileSchema, passwordSchema } = require('../validators/me.validator');

router.use(auth); // toutes les routes /api/me/* demandent un jeton

router.get('/registrations', ctrl.myRegistrations); // 200, 401
router.get('/events', ctrl.myEvents);               // 200, 401 (F9)
router.put('/', validate(profileSchema), ctrl.updateProfile);            // 200, 401, 422 (F12)
router.put('/password', validate(passwordSchema), ctrl.changePassword); // 204, 401, 422 (F12)

module.exports = router;
