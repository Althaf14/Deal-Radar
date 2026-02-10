const express = require('express');
const router = express.Router();
const { createDeal, getActiveDeals, getDealById, getDealAnalytics } = require('../controllers/dealController');
const { protect, authorize } = require('../middleware/authMiddleware');

router.post('/', protect, authorize('shop'), createDeal);
router.get('/analytics', protect, authorize('shop'), getDealAnalytics); // Specific route BEFORE dynamic :id
router.get('/active', getActiveDeals);
router.get('/active/:id', getDealById);

module.exports = router;
