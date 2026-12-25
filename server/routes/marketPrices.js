const express = require('express');
const router = express.Router();
const marketPriceController = require('../controllers/marketPriceController');
const wrap = require('../utils/wrap');

router.get('/', wrap(marketPriceController.getAll));
router.get('/info', wrap(marketPriceController.getInfo));
router.get('/:crop', wrap(marketPriceController.getByCrop));

module.exports = router;
