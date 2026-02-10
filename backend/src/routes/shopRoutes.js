const express = require('express');
const router = express.Router();
const { createShop, getShopById, getShops, updateShop, getShopDashboard } = require('../controllers/shopController');
const { protect, authorize } = require('../middleware/authMiddleware');

// Dashboard route - Must be defined BEFORE /:id to avoid conflict
router.get('/dashboard', protect, authorize('shop'), getShopDashboard);

router.post('/', protect, createShop);
router.get('/', getShops);
router.get('/:id', getShopById);
router.put('/:id', protect, updateShop);

module.exports = router;
