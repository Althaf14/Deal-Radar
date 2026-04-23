const express = require('express');
const router = express.Router();
const { trackShopView, trackSearch, trackDealView } = require('../controllers/trackingController');
const { protect } = require('../middleware/authMiddleware');

router.post('/shop-view', protect, trackShopView);
router.post('/search', protect, trackSearch);
router.post('/deal-view', protect, trackDealView);

module.exports = router;
