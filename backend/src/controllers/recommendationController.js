const User = require('../models/User');
const Shop = require('../models/Shop');
const Deal = require('../models/Deal');
const calculateDistance = require('../utils/geolocation');

// @desc    Get smart recommendations
// @route   GET /api/recommendations
// @access  Private
const getRecommendations = async (req, res) => {
    try {
        if (!req.user) {
            return res.status(401).json({ message: 'Authentication required' });
        }
        const userId = req.user.id;
        const user = await User.findById(userId);

        if (!user) {
            return res.status(404).json({ message: 'User not found' });
        }

        if (!user.location || !user.location.lat) {
            return res.status(400).json({ message: 'User location required for recommendations' });
        }

        // 1. Identify Top Categories
        // Fetch user with populated wishlist to get categories
        const userWithWishlist = await User.findById(userId).populate('wishlist', 'category');
        const wishlistCategories = userWithWishlist.wishlist.map(shop => shop.category);
        const viewedCategories = user.viewedCategories;

        // Combine categories (Unique set)
        const searchedCategories = user.searchedCategories || [];
        const relevantCategories = [...new Set([...wishlistCategories, ...viewedCategories, ...searchedCategories])];

        // 2. Find Candidate Shops
        let shops = await Shop.find({
            category: { $in: relevantCategories }
        }).lean();

        // 3. Filter Candidates
        const recommended = [];

        for (const shop of shops) {
            // Calculate distance
            const distance = calculateDistance(
                user.location.lat,
                user.location.lng,
                shop.location.lat,
                shop.location.lng
            );

            // Filter Rule: Distance <= 50km
            if (distance > 50) continue;

            // 4. Attach Active Deal
            const activeDeal = await Deal.findOne({
                shopId: shop._id,
                isActive: true,
                startDate: { $lte: new Date() },
                endDate: { $gte: new Date() }
            }).select('title discountPercentage dealImage');

            if (activeDeal) {
                // Determine Recommendation Reason
                let reason = "Popular in your area";
                let priorityScore = 1;

                if (wishlistCategories.includes(shop.category)) {
                    reason = `Because you like ${shop.category}`;
                    priorityScore = 4; // Highest priority
                } else if (searchedCategories.includes(shop.category)) {
                    reason = "Based on your recent searches";
                    priorityScore = 3;
                } else if (viewedCategories.includes(shop.category)) {
                    reason = "Based on your viewing history";
                    priorityScore = 2;
                }

                recommended.push({
                    shopId: shop._id, // Adding shopId here for links
                    shopName: shop.name,
                    category: shop.category,
                    rating: shop.rating,
                    distance: parseFloat(distance.toFixed(2)),
                    shopImage: shop.shopImage, // Ensure image is passed
                    deal: activeDeal,
                    reason,
                    priorityScore
                });
            }
        }

        // 4.5 Fallback Logic: If no recommendations found from categories, recommend top rated local deals
        if (recommended.length === 0) {
            let allShops = await Shop.find({}).lean();
            for (const shop of allShops) {
                const distance = calculateDistance(
                    user.location.lat,
                    user.location.lng,
                    shop.location.lat,
                    shop.location.lng
                );

                if (distance > 100) continue; // expanded radius

                const activeDeal = await Deal.findOne({
                    shopId: shop._id,
                    isActive: true,
                    startDate: { $lte: new Date() },
                    endDate: { $gte: new Date() }
                }).select('title discountPercentage dealImage');

                if (activeDeal) {
                    recommended.push({
                        shopId: shop._id, // Adding shopId here for links
                        shopName: shop.name,
                        category: shop.category,
                        rating: shop.rating,
                        distance: parseFloat(distance.toFixed(2)),
                        shopImage: shop.shopImage,
                        deal: activeDeal,
                        reason: "Top Rated Nearby Deals",
                        priorityScore: 0 // Lower priority than explicit matches
                    });
                }
            }
        }

        // 5. Ranking / Sorting
        // Sort by: Priority Score -> Highest Rating -> Highest Discount
        recommended.sort((a, b) => {
            if (b.priorityScore !== a.priorityScore) {
                return b.priorityScore - a.priorityScore; // Higher priority first
            }
            if (b.rating !== a.rating) {
                return b.rating - a.rating;
            }
            return b.deal.discountPercentage - a.deal.discountPercentage;
        });

        res.json(recommended);

    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};

module.exports = {
    getRecommendations,
};

/**
 * FUTURE SCOPE & ENHANCEMENTS (ACADEMIC NOTES)
 * -------------------------------------------
 * 1. Machine Learning Based Recommendations:
 *    - Currently, we use a simple rule-based content-based filtering system.
 *    - Future versions could implement libraries like Tensorflow.js or integration 
 *      with Python-based ML services to predict user interest based on complex patterns.
 * 
 * 2. Collaborative Filtering:
 *    - The current system only looks at individual user history (Content-Based).
 *    - "Users who viewed this also viewed that" logic could be added by analyzing 
 *      the behaviors of groups of similar users.
 * 
 * 3. Real-time Push Notifications:
 *    - Using Firebase Cloud Messaging (FCM) or WebSockets (Socket.io), the system 
 *      could instantly notify users when a new deal is posted by a shop within 
 *      their 5km radius or matching their favorite categories.
 * 
 * 4. Hybrid Recommendation Engine:
 *    - Combining both content-based and collaborative filtering to provide 
 *      more accurate and diverse recommendations.
 */
