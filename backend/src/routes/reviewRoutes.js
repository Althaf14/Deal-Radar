const express = require('express');
const router = express.Router();
const { addReview, getShopReviews, getUserReviews, getDealReviews } = require('../controllers/reviewController');
const { protect } = require('../middleware/authMiddleware');

router.post('/', protect, addReview);
router.get('/shop/:shopId', getShopReviews);
router.get('/deal/:dealId', getDealReviews);
router.get('/user', protect, getUserReviews);

module.exports = router;
