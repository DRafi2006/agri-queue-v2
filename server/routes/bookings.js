const express = require('express');
const router = express.Router();
const bookingController = require('../controllers/bookingController');
const wrap = require('../utils/wrap');
const { authMiddleware } = require('../middleware/auth');

router.post('/', authMiddleware, wrap(bookingController.create));
router.get('/', authMiddleware, wrap(bookingController.getAll));
router.get('/:id', authMiddleware, wrap(bookingController.getById));
router.delete('/:id/cancel', authMiddleware, wrap(bookingController.cancel));

module.exports = router;
