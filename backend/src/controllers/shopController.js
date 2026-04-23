const Shop = require('../models/Shop');
const Deal = require('../models/Deal');
const ExcelJS = require('exceljs');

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
            categories: Array.isArray(category) ? category : [category],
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
        const shop = await Shop.findById(req.params.id).lean();

        if (shop) {
            const deals = await Deal.find({
                shopId: shop._id,
                isActive: true,
                endDate: { $gte: new Date() }
            });
            shop.deals = deals;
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
                { categories: { $regex: search, $options: 'i' } }
            ];
        }

        // 2. Category Filter (Exact match or in array)
        if (category && category !== 'All') {
            query.categories = category;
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
        const totalViews = deals.reduce((acc, deal) => acc + (deal.views || 0), 0);

        const currentDate = new Date();
        const activeDeals = deals.filter(deal =>
            deal.isActive && new Date(deal.endDate) >= currentDate
        ).length;

        const expiredDeals = totalDeals - activeDeals;

        // 4. Attach counts to each shop
        const shopsWithCounts = shops.map(shop => {
            const count = deals.filter(deal => 
                deal.shopId.toString() === shop._id.toString() && 
                deal.isActive && 
                new Date(deal.endDate) >= currentDate
            ).length;
            
            return {
                ...shop.toObject(),
                dealsCount: count
            };
        });

        // 5. Return Data
        res.json({
            totalShops,
            totalActiveDeals: activeDeals,
            totalExpiredDeals: expiredDeals,
            totalViews,
            shops: shopsWithCounts
        });

    } catch (error) {
        console.error('Dashboard Stats Error:', error);
        res.status(500).json({ message: 'Server Error: Unable to fetch dashboard stats' });
    }
};

// @desc    Export Shop Analytics to Excel
// @route   GET /api/shops/export
// @access  Private (ShopOwner)
const exportShopAnalytics = async (req, res) => {
    try {
        const shops = await Shop.find({ ownerId: req.user.id });
        const shopIds = shops.map(s => s._id);
        const deals = await Deal.find({ shopId: { $in: shopIds } });

        const workbook = new ExcelJS.Workbook();
        workbook.creator = 'DealRadar';
        workbook.lastModifiedBy = 'DealRadar';
        workbook.created = new Date();

        // 1. Summary Sheet
        const summarySheet = workbook.addWorksheet('Summary');
        summarySheet.columns = [
            { header: 'Metric', key: 'metric', width: 25 },
            { header: 'Value', key: 'value', width: 20 }
        ];
        summarySheet.getRow(1).font = { bold: true, color: { argb: 'FFFFFFFF' } };
        summarySheet.getRow(1).fill = { type: 'pattern', pattern: 'solid', fgColor: { argb: 'FF4F46E5' } }; // Indigo-600 alternate
        
        summarySheet.addRow({ metric: 'Total Shops', value: shops.length });
        summarySheet.addRow({ metric: 'Total Deals Created', value: deals.length });
        summarySheet.addRow({ metric: 'Currently Active Deals', value: deals.filter(d => d.isActive && new Date(d.endDate) >= new Date()).length });
        summarySheet.addRow({ metric: 'Aggregate Views', value: deals.reduce((acc, d) => acc + (d.views || 0), 0) });

        // 2. Shops Sheet
        const shopSheet = workbook.addWorksheet('Shops List');
        shopSheet.columns = [
            { header: 'Shop Name', key: 'name', width: 30 },
            { header: 'Categories', key: 'categories', width: 35 },
            { header: 'Rating', key: 'rating', width: 12 },
            { header: 'Active Deals', key: 'dealsCount', width: 15 },
            { header: 'Status', key: 'status', width: 15 }
        ];
        shopSheet.getRow(1).font = { bold: true, color: { argb: 'FFFFFFFF' } };
        shopSheet.getRow(1).fill = { type: 'pattern', pattern: 'solid', fgColor: { argb: 'FF4F46E5' } };

        shops.forEach(shop => {
            shopSheet.addRow({
                name: shop.name,
                categories: shop.categories.join(', '),
                rating: shop.rating,
                dealsCount: deals.filter(d => d.shopId.toString() === shop._id.toString() && d.isActive && new Date(d.endDate) >= new Date()).length,
                status: shop.isBlocked ? 'Blocked' : 'Active'
            });
        });

        // 3. Deals Sheet
        const dealSheet = workbook.addWorksheet('Deals Performance');
        dealSheet.columns = [
            { header: 'Deal Title', key: 'title', width: 40 },
            { header: 'Shop', key: 'shop', width: 30 },
            { header: 'Views', key: 'views', width: 12 },
            { header: 'Discount', key: 'discount', width: 15 },
            { header: 'End Date', key: 'end', width: 20 },
            { header: 'Status', key: 'status', width: 18 }
        ];
        dealSheet.getRow(1).font = { bold: true, color: { argb: 'FFFFFFFF' } };
        dealSheet.getRow(1).fill = { type: 'pattern', pattern: 'solid', fgColor: { argb: 'FF4F46E5' } };

        deals.sort((a, b) => (b.views || 0) - (a.views || 0)).forEach(deal => {
            const shop = shops.find(s => s._id.toString() === deal.shopId.toString());
            const isActive = deal.isActive && new Date(deal.endDate) >= new Date();
            dealSheet.addRow({
                title: deal.title,
                shop: shop ? shop.name : 'Unknown',
                views: deal.views || 0,
                discount: `${deal.discountPercentage}% OFF`,
                end: deal.endDate.toLocaleDateString(),
                status: isActive ? 'Active' : 'Expired/Inactive'
            });
        });

        res.setHeader('Content-Type', 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet');
        res.setHeader('Content-Disposition', 'attachment; filename=DealRadar_Analytics.xlsx');

        await workbook.xlsx.write(res);
        res.end();

    } catch (error) {
        console.error('Export Error:', error);
        res.status(500).json({ message: 'Server Error: Unable to export analytics' });
    }
};

module.exports = {
    createShop,
    getShopById,
    getShops,
    updateShop,
    getShopDashboard,
    exportShopAnalytics,
};
