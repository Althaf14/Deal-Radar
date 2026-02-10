const User = require('../models/User');
const Shop = require('../models/Shop');
const Deal = require('../models/Deal');
const Review = require('../models/Review');

/**
 * @desc    Get System Stats
 * @route   GET /api/admin/stats
 * @access  Private (Admin)
 * @academic_note System Governance
 * Aggregating data from multiple collections allows administrators to monitor 
 * platform health and growth, a key component of IT governance.
 */
const getSystemStats = async (req, res) => {
    try {
        const [totalUsers, totalShops, totalDeals, totalReviews] = await Promise.all([
            User.countDocuments(),
            Shop.countDocuments(),
            Deal.countDocuments(),
            Review.countDocuments()
        ]);

        res.json({
            totalUsers,
            totalShops,
            totalDeals,
            totalReviews
        });
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};

/**
 * @desc    Block/Unblock a Shop
 * @route   PUT /api/admin/shops/:id/block
 * @access  Private (Admin)
 */
const toggleShopBlock = async (req, res) => {
    try {
        const shop = await Shop.findById(req.params.id);

        if (!shop) {
            return res.status(404).json({ message: 'Shop not found' });
        }

        shop.isBlocked = !shop.isBlocked;
        await shop.save();

        res.json({
            message: `Shop ${shop.isBlocked ? 'blocked' : 'unblocked'} successfully`,
            shop
        });
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};

/**
 * @desc    Delete a Review (Moderation)
 * @route   DELETE /api/admin/reviews/:id
 * @access  Private (Admin)
 */
const deleteReview = async (req, res) => {
    try {
        const review = await Review.findById(req.params.id);

        if (!review) {
            return res.status(404).json({ message: 'Review not found' });
        }

        await review.deleteOne();
        res.json({ message: 'Review removed by moderator' });
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};

module.exports = {
    getSystemStats,
    toggleShopBlock,
    deleteReview
};
