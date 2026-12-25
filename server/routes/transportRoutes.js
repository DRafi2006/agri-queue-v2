const express = require('express');
const router = express.Router();
const transportController = require('../controllers/transportController');
const { authMiddleware } = require('../middleware/auth');

router.post('/book', authMiddleware, transportController.bookTransport);
router.get('/my-bookings', authMiddleware, transportController.getMyBookings);

module.exports = router;
