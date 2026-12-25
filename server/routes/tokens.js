const express = require('express');
const router = express.Router();
const tokenController = require('../controllers/tokenController');
const wrap = require('../utils/wrap');
const { optionalAuth, staffOnly } = require('../middleware/auth');

router.get('/:id', optionalAuth, wrap(tokenController.getById));
router.post('/:id/scan', staffOnly, wrap(tokenController.scan));
router.post('/:id/complete', staffOnly, wrap(tokenController.complete));

module.exports = router;
