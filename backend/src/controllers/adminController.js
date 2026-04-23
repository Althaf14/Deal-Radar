const User = require('../models/User');
const Shop = require('../models/Shop');
const Deal = require('../models/Deal');
const Review = require('../models/Review');
const AuditLog = require('../models/AuditLog');

// ─────────────────────────────────────────────
// Internal Helper – Write an audit log entry
// ─────────────────────────────────────────────
const logAction = async (adminId, adminName, action, targetType, targetId, details, ip) => {
    try {
        await AuditLog.create({ adminId, adminName, action, targetType, targetId: String(targetId), details, ip });
    } catch (err) {
        console.error('Audit log failed:', err.message);
    }
};

// ─────────────────────────────────────────────
// @desc    Get System Stats
// @route   GET /api/admin/stats
// @access  Private (Admin)
// ─────────────────────────────────────────────
const getSystemStats = async (req, res) => {
    try {
        const [totalUsers, totalShops, totalDeals, totalReviews] = await Promise.all([
            User.countDocuments(),
            Shop.countDocuments(),
            Deal.countDocuments(),
            Review.countDocuments()
        ]);
        res.json({ totalUsers, totalShops, totalDeals, totalReviews });
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};

// ─────────────────────────────────────────────
// @desc    Get All Users
// @route   GET /api/admin/users
// @access  Private (Admin)
// ─────────────────────────────────────────────
const getAllUsers = async (req, res) => {
    try {
        const users = await User.find().select('-password').sort({ createdAt: -1 });
        res.json(users);
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};

// ─────────────────────────────────────────────
// @desc    Delete a User
// @route   DELETE /api/admin/users/:id
// @access  Private (Admin)
// ─────────────────────────────────────────────
const deleteUser = async (req, res) => {
    try {
        const user = await User.findById(req.params.id);
        if (!user) return res.status(404).json({ message: 'User not found' });
        if (user.role === 'admin') return res.status(403).json({ message: 'Cannot delete an admin account' });

        await user.deleteOne();

        await logAction(
            req.user._id, req.user.name,
            'DELETE_USER', 'User', req.params.id,
            `Deleted user: ${user.name} (${user.email})`,
            req.ip
        );

        res.json({ message: `User "${user.name}" deleted successfully` });
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};

// ─────────────────────────────────────────────
// @desc    Update User Role
// @route   PUT /api/admin/users/:id/role
// @access  Private (Admin)
// ─────────────────────────────────────────────
const updateUserRole = async (req, res) => {
    try {
        const { role } = req.body;
        if (!['customer', 'shop'].includes(role)) {
            return res.status(400).json({ message: 'Invalid role. Must be customer or shop.' });
        }

        const user = await User.findById(req.params.id).select('-password');
        if (!user) return res.status(404).json({ message: 'User not found' });
        if (user.role === 'admin') return res.status(403).json({ message: 'Cannot change an admin\'s role' });

        const oldRole = user.role;
        user.role = role;
        await user.save();

        await logAction(
            req.user._id, req.user.name,
            'CHANGE_USER_ROLE', 'User', user._id,
            `Changed role of "${user.name}" from ${oldRole} → ${role}`,
            req.ip
        );

        res.json({ message: `Role updated to "${role}"`, user });
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};

// ─────────────────────────────────────────────
// @desc    Block/Unblock a Shop
// @route   PUT /api/admin/shops/:id/block
// @access  Private (Admin)
// ─────────────────────────────────────────────
const toggleShopBlock = async (req, res) => {
    try {
        const shop = await Shop.findById(req.params.id);
        if (!shop) return res.status(404).json({ message: 'Shop not found' });

        shop.isBlocked = !shop.isBlocked;
        await shop.save();

        await logAction(
            req.user._id, req.user.name,
            shop.isBlocked ? 'BLOCK_SHOP' : 'UNBLOCK_SHOP', 'Shop', shop._id,
            `${shop.isBlocked ? 'Blocked' : 'Unblocked'} shop: "${shop.name}"`,
            req.ip
        );

        res.json({
            message: `Shop ${shop.isBlocked ? 'blocked' : 'unblocked'} successfully`,
            shop
        });
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};

// ─────────────────────────────────────────────
// @desc    Delete a Review (Moderation)
// @route   DELETE /api/admin/reviews/:id
// @access  Private (Admin)
// ─────────────────────────────────────────────
const deleteReview = async (req, res) => {
    try {
        const review = await Review.findById(req.params.id);
        if (!review) return res.status(404).json({ message: 'Review not found' });

        await review.deleteOne();

        await logAction(
            req.user._id, req.user.name,
            'DELETE_REVIEW', 'Review', req.params.id,
            `Deleted review ID: ${req.params.id}`,
            req.ip
        );

        res.json({ message: 'Review removed by moderator' });
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};

// ─────────────────────────────────────────────
// @desc    Get All Deals (Admin View)
// @route   GET /api/admin/deals
// @access  Private (Admin)
// ─────────────────────────────────────────────
const getAllDeals = async (req, res) => {
    try {
        const deals = await Deal.find().populate('shopId', 'name category').sort({ _id: -1 });
        res.json(deals);
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};

// ─────────────────────────────────────────────
// @desc    Get Audit Logs
// @route   GET /api/admin/audit-logs
// @access  Private (Admin)
// ─────────────────────────────────────────────
const getAuditLogs = async (req, res) => {
    try {
        const page = parseInt(req.query.page) || 1;
        const limit = parseInt(req.query.limit) || 50;
        const skip = (page - 1) * limit;
        const filterAction = req.query.action || null;

        const query = filterAction ? { action: filterAction } : {};
        const total = await AuditLog.countDocuments(query);
        const logs = await AuditLog.find(query)
            .sort({ createdAt: -1 })
            .skip(skip)
            .limit(limit);

        res.json({ logs, total, page, pages: Math.ceil(total / limit) });
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};

module.exports = {
    getSystemStats,
    getAllUsers,
    deleteUser,
    updateUserRole,
    toggleShopBlock,
    deleteReview,
    getAllDeals,
    getAuditLogs,
};
