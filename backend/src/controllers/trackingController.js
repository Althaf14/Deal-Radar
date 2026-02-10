const User = require('../models/User');
const Shop = require('../models/Shop');

// @desc    Track when user views a shop
// @route   POST /api/track/shop-view
// @access  Private (Logged in user)
const trackShopView = async (req, res) => {
    try {
        const { shopId } = req.body;
        const userId = req.user.id; // From middleware

        const shop = await Shop.findById(shopId);
        if (!shop) {
            return res.status(404).json({ message: 'Shop not found' });
        }

        // Update user tracking data
        // $addToSet ensures no duplicates
        await User.findByIdAndUpdate(userId, {
            $addToSet: {
                viewedShops: shopId,
                viewedCategories: shop.category
            }
        });

        res.status(200).json({ message: 'Tracking updated' });
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};

module.exports = {
    trackShopView,
};
