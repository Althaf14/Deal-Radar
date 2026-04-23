const Review = require('../models/Review');
const Shop = require('../models/Shop');
const Deal = require('../models/Deal');

// @desc    Add a review for a shop
// @route   POST /api/reviews
// @access  Private (Customer)
const addReview = async (req, res) => {
    try {
        const { shopId, dealId, rating, comment } = req.body;
        const userId = req.user.id;

        if (!shopId || !rating) {
            return res.status(400).json({ message: 'Shop ID and rating are required' });
        }

        // Check if user already reviewed this shop/deal
        const query = { userId, shopId };
        if (dealId) query.dealId = dealId;
        else query.dealId = { $exists: false }; // Specific to shop-only review

        const existingReview = await Review.findOne(query);
        if (existingReview) {
            return res.status(400).json({ message: dealId ? 'You have already reviewed this product' : 'You have already reviewed this shop' });
        }

        const review = await Review.create({
            userId,
            shopId,
            dealId,
            rating,
            comment,
        });

        if (dealId) {
            // Update Deal Aggregate Rating
            const reviews = await Review.find({ dealId });
            const avgRating = reviews.reduce((acc, item) => item.rating + acc, 0) / reviews.length;
            await Deal.findByIdAndUpdate(dealId, { 
                rating: Number(avgRating.toFixed(1)),
                numReviews: reviews.length
            });
        } else {
            // Update Shop Aggregate Rating
            const reviews = await Review.find({ shopId, dealId: { $exists: false } });
            const avgRating = reviews.reduce((acc, item) => item.rating + acc, 0) / reviews.length;
            await Shop.findByIdAndUpdate(shopId, { rating: Number(avgRating.toFixed(1)) });
        }

        res.status(201).json(review);
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};

// @desc    Get all reviews of a shop
// @route   GET /api/reviews/shop/:shopId
// @access  Public
const getShopReviews = async (req, res) => {
    try {
        const reviews = await Review.find({ shopId: req.params.shopId }).populate('userId', 'name profileImage');
        res.json(reviews);
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};

// @desc    Get all reviews by a user
// @route   GET /api/reviews/user
// @access  Private
const getUserReviews = async (req, res) => {
    try {
        const reviews = await Review.find({ userId: req.user.id })
            .populate('shopId', 'name category')
            .populate('dealId', 'title productName');
        res.json(reviews);
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};

// @desc    Get all reviews of a deal
// @route   GET /api/reviews/deal/:dealId
// @access  Public
const getDealReviews = async (req, res) => {
    try {
        const reviews = await Review.find({ dealId: req.params.dealId }).populate('userId', 'name profileImage');
        res.json(reviews);
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};

module.exports = {
    addReview,
    getShopReviews,
    getUserReviews,
    getDealReviews,
};
