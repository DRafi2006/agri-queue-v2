const express = require('express');
const router = express.Router();
const centerController = require('../controllers/centerController');
const wrap = require('../utils/wrap');
const { optionalAuth, staffOnly } = require('../middleware/auth');

router.get('/', optionalAuth, wrap(centerController.getAll));
router.get('/:id/status', optionalAuth, wrap(centerController.getStatus));
router.put('/:id/whatsapp', staffOnly, wrap(centerController.setWhatsApp));

module.exports = router;
