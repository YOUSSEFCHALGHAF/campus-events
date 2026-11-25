const router = require('express').Router();
const validate = require('../middlewares/validate');
const auth = require('../middlewares/auth');
const isOwnerOrAdmin = require('../middlewares/isOwnerOrAdmin');
const ctrl = require('../controllers/event.controller');
const { createEventSchema, updateEventSchema, listQuerySchema } = require('../validators/event.validator');

router.get('/', validate(listQuerySchema, 'query'), ctrl.list);                       // public
router.get('/:id', ctrl.getById);                                                      // public, 404
router.post('/', auth, validate(createEventSchema), ctrl.create);                      // 201, 401, 422
router.put('/:id', auth, isOwnerOrAdmin, validate(updateEventSchema), ctrl.update);    // 200, 403, 404, 409, 422
router.delete('/:id', auth, isOwnerOrAdmin, ctrl.remove);                              // 204, 403, 404

module.exports = router;