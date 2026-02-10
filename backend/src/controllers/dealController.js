const Deal = require('../models/Deal');
const Shop = require('../models/Shop');

// @desc    Create a new deal
// @route   POST /api/deals
// @access  Private (ShopOwner)
const createDeal = async (req, res) => {
    try {
        const { shopId, title, description, discountPercentage, startDate, endDate, dealImage } = req.body;

        const deal = await Deal.create({
            shopId,
            title,
            description,
            discountPercentage,
            startDate,
            endDate,
            dealImage,
            isActive: true,
        });

        res.status(201).json(deal);
    } catch (error) {
        console.error('Deal Creation Error:', error);
        res.status(500).json({ message: error.message });
    }
};

// @desc    Get all active deals
// @route   GET /api/deals/active
// @access  Public
const getActiveDeals = async (req, res) => {
    try {
        const today = new Date();

        const deals = await Deal.find({
            isActive: true,
            endDate: { $gte: today }, // Only future expiration
            startDate: { $lte: today } // Started already
        }).populate('shopId', 'name category rating location'); // Get shop details too

        res.json(deals);
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};

// @desc    Get deal by ID and increment views
// @route   GET /api/deals/active/:id
// @access  Public
const getDealById = async (req, res) => {
    try {
        const deal = await Deal.findById(req.params.id).populate('shopId', 'name category rating location');

        if (deal) {
            // Increment views (Atomic update)
            deal.views = (deal.views || 0) + 1;
            await deal.save();

            res.json(deal);
        } else {
            res.status(404).json({ message: 'Deal not found' });
        }
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};

/**
 * @desc    Get Deal Analytics (Top viewed deals)
 * @route   GET /api/deals/analytics
 * @access  Private (Shop Only)
 * @academic_note Decision Support System (DSS)
 * This endpoint provides actionable insights by identifying high-performing deals. 
 * Shop owners can use this data to understand customer preferences and optimize future campaigns.
 */
const getDealAnalytics = async (req, res) => {
    try {
        // 1. Find shops owned by user
        const shops = await Shop.find({ ownerId: req.user.id });
        const shopIds = shops.map(s => s._id);

        // 2. Find deals for these shops, sort by views descending
        const deals = await Deal.find({ shopId: { $in: shopIds } })
            .sort({ views: -1 })
            .limit(3)
            .select('title views startDate endDate');

        res.json(deals);
    } catch (error) {
        console.error('Analytics Error:', error);
        res.status(500).json({ message: 'Server Error' });
    }
};

module.exports = {
    createDeal,
    getActiveDeals,
    getDealById,
    getDealAnalytics
};
