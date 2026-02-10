const express = require('express');
const router = express.Router();
const { getSystemStats, toggleShopBlock, deleteReview } = require('../controllers/adminController');
const { protect, authorize } = require('../middleware/authMiddleware');

// All routes are protected and require 'admin' role
router.use(protect);
router.use(authorize('admin'));

router.get('/stats', getSystemStats);
router.put('/shops/:id/block', toggleShopBlock);
router.delete('/reviews/:id', deleteReview);

module.exports = router;
