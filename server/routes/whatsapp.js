const express = require('express');
const router = express.Router();
const whatsapp = require('../controllers/whatsappController');
const { authMiddleware } = require('../middleware/auth');
const wrap = require('../utils/wrap');

router.get('/me', authMiddleware, wrap(whatsapp.getMine));
router.put('/me', authMiddleware, wrap(whatsapp.setMine));

// Called by Twilio, as web forms.
const form = express.urlencoded({ extended: false, limit: '50kb' });
router.post('/status', form, whatsapp.fromTwilio, wrap(whatsapp.status));
router.post('/incoming', form, whatsapp.fromTwilio, wrap(whatsapp.incoming));

module.exports = router;
