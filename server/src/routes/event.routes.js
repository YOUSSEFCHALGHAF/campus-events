const router = require('express').Router();
const validate = require('../middlewares/validate');
const auth = require('../middlewares/auth');
const isOwnerOrAdmin = require('../middlewares/isOwnerOrAdmin');
const ctrl = require('../controllers/event.controller');
const registrationCtrl = require('../controllers/registration.controller');
const commentCtrl = require('../controllers/comment.controller');
const { commentSchema } = require('../validators/comment.validator');
const { createEventSchema, updateEventSchema, listQuerySchema } = require('../validators/event.validator');

router.get('/', validate(listQuerySchema, 'query'), ctrl.list);                       // public
router.get('/:id', ctrl.getById);                                                      // public, 404
router.post('/', auth, validate(createEventSchema), ctrl.create);                      // 201, 401, 422
router.put('/:id', auth, isOwnerOrAdmin, validate(updateEventSchema), ctrl.update);    // 200, 403, 404, 409, 422
router.delete('/:id', auth, isOwnerOrAdmin, ctrl.remove);                              // 204, 403, 404

// F8 : inscription / désinscription de l'utilisateur connecté
router.post('/:id/registrations', auth, registrationCtrl.register);     // 201, 401, 404, 409
router.delete('/:id/registrations', auth, registrationCtrl.unregister); // 204, 401, 404

// F11 : commentaires d'un événement
router.get('/:id/comments', commentCtrl.list);                                         // 200, 400
router.post('/:id/comments', auth, validate(commentSchema), commentCtrl.create);       // 201, 401, 404, 422

// F16 (bonus) : export CSV des inscrits, réservé à l'organisateur ou à l'admin
router.get('/:id/participants.csv', auth, isOwnerOrAdmin, ctrl.exportParticipants);    // 200, 401, 403, 404

module.exports = router;
