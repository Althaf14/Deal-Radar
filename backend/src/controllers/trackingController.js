const User = require('../models/User');
const Shop = require('../models/Shop');
const Deal = require('../models/Deal');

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

// @desc    Track when user searches or filters by category
// @route   POST /api/track/search
// @access  Private
const trackSearch = async (req, res) => {
    try {
        const { category } = req.body;
        const userId = req.user.id;

        if (category && category !== 'All') {
            await User.findByIdAndUpdate(userId, {
                $addToSet: {
                    searchedCategories: category
                }
            });
        }
        res.status(200).json({ message: 'Search tracked' });
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};

// @desc    Track when user interacts with a deal
// @route   POST /api/track/deal-view
// @access  Private
const trackDealView = async (req, res) => {
    try {
        const { dealId } = req.body;
        const userId = req.user.id;

        const deal = await Deal.findById(dealId).populate('shopId');
        if (!deal) {
            return res.status(404).json({ message: 'Deal not found' });
        }

        // Atomic increment
        await Deal.findByIdAndUpdate(dealId, { $inc: { views: 1 } });

        // Update user tracking for recommendations
        if (deal.shopId) {
            await User.findByIdAndUpdate(userId, {
                $addToSet: {
                    viewedShops: deal.shopId._id,
                    viewedCategories: deal.shopId.category
                }
            });
        }

        res.status(200).json({ message: 'Deal engagement tracked' });
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};

module.exports = {
    trackShopView,
    trackSearch,
    trackDealView
};
