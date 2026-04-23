const express = require('express');
const router = express.Router();
const {
    getSystemStats,
    getAllUsers,
    deleteUser,
    updateUserRole,
    toggleShopBlock,
    deleteReview,
    getAllDeals,
    getAuditLogs,
} = require('../controllers/adminController');
const { protect, authorize } = require('../middleware/authMiddleware');

// All routes are protected and require 'admin' role
router.use(protect);
router.use(authorize('admin'));

// Stats
router.get('/stats', getSystemStats);

// User management
router.get('/users', getAllUsers);
router.delete('/users/:id', deleteUser);
router.put('/users/:id/role', updateUserRole);

// Shop moderation
router.put('/shops/:id/block', toggleShopBlock);

// Review moderation
router.delete('/reviews/:id', deleteReview);

// Deals
router.get('/deals', getAllDeals);

// Audit logs
router.get('/audit-logs', getAuditLogs);

module.exports = router;
