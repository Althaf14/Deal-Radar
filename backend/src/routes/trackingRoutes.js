const express = require('express');
const router = express.Router();
const { trackShopView } = require('../controllers/trackingController');
const { protect } = require('../middleware/authMiddleware');

router.post('/shop-view', protect, trackShopView);

module.exports = router;
