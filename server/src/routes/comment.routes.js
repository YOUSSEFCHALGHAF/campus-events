const router = require('express').Router();
const auth = require('../middlewares/auth');
const ctrl = require('../controllers/comment.controller');

router.delete('/:id', auth, ctrl.remove); // 204, 401, 403, 404

module.exports = router;
