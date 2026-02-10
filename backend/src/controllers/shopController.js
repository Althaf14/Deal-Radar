const Shop = require('../models/Shop');
const Deal = require('../models/Deal');

// @desc    Create a new shop
// @route   POST /api/shops
// @access  Private (ShopOwner)
const createShop = async (req, res) => {
    try {
        const { name, category, location, shopImage } = req.body;

        if (!name || !category || !location) {
            return res.status(400).json({ message: 'Please add all fields' });
        }

        const shop = await Shop.create({
            name,
            category,
            location,
            shopImage,
            ownerId: req.user.id,
        });

        res.status(201).json(shop);
    } catch (error) {
        console.error('Shop Creation Error:', error);
        res.status(500).json({ message: error.message });
    }
};

// @desc    Get shop by ID
// @route   GET /api/shops/:id
// @access  Public
const getShopById = async (req, res) => {
    try {
        const shop = await Shop.findById(req.params.id);

        if (shop) {
            res.json(shop);
        } else {
            res.status(404).json({ message: 'Shop not found' });
        }
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};

// @desc    Get all shops with advanced filtering
// @route   GET /api/shops
// @access  Public
// @academic_note Query Optimization
// By building a dynamic filter object, we leverage MongoDB's powerful query engine.
// Using text search (regex) and range queries ($gte) allows precise data retrieval without
// fetching all records and filtering in memory, which is crucial for scalability.
const getShops = async (req, res) => {
    try {
        const { search, category, minRating } = req.query;
        let query = {};

        // 1. Search Filter (Name or Category) - RegExp for partial match, case-insensitive
        if (search) {
            query.$or = [
                { name: { $regex: search, $options: 'i' } },
                { category: { $regex: search, $options: 'i' } }
            ];
        }

        // 2. Category Filter (Exact match)
        if (category && category !== 'All') {
            query.category = category;
        }

        // 3. Rating Filter (Minimum Rating)
        if (minRating) {
            query.rating = { $gte: Number(minRating) };
        }

        // 4. Distance Filter (Optional - Requires User Location)
        // If we implemented geospatial, we'd use $geoNear here.
        // For now, simpler scalar filters are sufficient.

        const shops = await Shop.find(query).sort({ rating: -1 }); // Sort by highest rating by default
        res.json(shops);
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};

// @desc    Update shop
// @route   PUT /api/shops/:id
// @access  Private (ShopOwner)
const updateShop = async (req, res) => {
    try {
        const shop = await Shop.findById(req.params.id);

        if (!shop) {
            return res.status(404).json({ message: 'Shop not found' });
        }

        // Check ownership
        if (shop.ownerId.toString() !== req.user.id) {
            return res.status(401).json({ message: 'User not authorized' });
        }

        const updatedShop = await Shop.findByIdAndUpdate(
            req.params.id,
            req.body,
            { new: true }
        );

        res.json(updatedShop);
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};

// @desc    Get Shop Owner Dashboard Stats
// @route   GET /api/shops/dashboard
// @access  Private (ShopOwner)
const getShopDashboard = async (req, res) => {
    try {
        // 1. Find all shops owned by this user
        const shops = await Shop.find({ ownerId: req.user.id });
        const shopIds = shops.map(shop => shop._id);

        // 2. Find all deals for these shops
        const deals = await Deal.find({ shopId: { $in: shopIds } });

        // 3. Calculate Stats
        const totalShops = shops.length;
        const totalDeals = deals.length;

        const currentDate = new Date();
        const activeDeals = deals.filter(deal =>
            deal.isActive && new Date(deal.endDate) >= currentDate
        ).length;

        const expiredDeals = totalDeals - activeDeals;

        // 4. Return Data
        res.json({
            totalShops,
            totalActiveDeals: activeDeals,
            totalExpiredDeals: expiredDeals,
            shops: shops // Optional: return list of shops if needed for dropdowns
        });

    } catch (error) {
        console.error('Dashboard Stats Error:', error);
        res.status(500).json({ message: 'Server Error: Unable to fetch dashboard stats' });
    }
};

module.exports = {
    createShop,
    getShopById,
    getShops,
    updateShop,
    getShopDashboard,
};
