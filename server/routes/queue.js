const express = require('express');
const router = express.Router();
const queueController = require('../controllers/queueController');
const wrap = require('../utils/wrap');
const { authMiddleware, optionalAuth, staffOnly } = require('../middleware/auth');

router.get('/:centerId/status', optionalAuth, queueController.getStatus);
router.get('/:centerId/staff', staffOnly, wrap(queueController.getStaffLine));
router.get('/:centerId/position/:farmerId', authMiddleware, queueController.getFarmerPosition);

module.exports = router;
