const mongoose = require('mongoose');
const dotenv = require('dotenv');
const User = require('../src/models/User');
const Shop = require('../src/models/Shop');
const Deal = require('../src/models/Deal');
const calculateDistance = require('../src/utils/geolocation');

dotenv.config();

const runVerification = async () => {
    try {
        await mongoose.connect(process.env.MONGODB_URI);
        console.log('DB Connected for Verification');

        // 1. Cleanup
        await User.deleteMany({});
        await Shop.deleteMany({});
        await Deal.deleteMany({});
        console.log('Cleaned DB');

        // 2. Mock User
        const user = await User.create({
            name: 'Test User',
            email: 'test@example.com',
            password: 'hashedpassword',
            location: { lat: 10.00, lng: 76.30 }, // Kochi coordinates approx
            viewedCategories: ['Electronics'],
            role: 'customer'
        });
        console.log(`Created User at 10.00, 76.30 with interest in 'Electronics'`);

        // 3. Mock Owner
        const owner = await User.create({
            name: 'Shop Owner',
            email: 'owner@example.com',
            password: 'pass',
            role: 'shop'
        });

        // 4. Create Mock Shops
        // Shop A: Good Match (Electronics, Nearby, High Rating)
        const shopA = await Shop.create({
            name: 'Shop A (Perfect Match)',
            category: 'Electronics',
            rating: 4.5,
            location: { lat: 10.01, lng: 76.31 }, // Very close
            ownerId: owner._id
        });

        // Shop B: Bad Rating (Electronics, Nearby, Low Rating)
        const shopB = await Shop.create({
            name: 'Shop B (Low Rating)',
            category: 'Electronics',
            rating: 3.0, // < 3.5 limit
            location: { lat: 10.01, lng: 76.31 },
            ownerId: owner._id
        });

        // Shop C: Far Away (Electronics, High Rating, Far)
        const shopC = await Shop.create({
            name: 'Shop C (Too Far)',
            category: 'Electronics',
            rating: 4.8,
            location: { lat: 10.50, lng: 76.80 }, // > 5km away
            ownerId: owner._id
        });

        // Shop D: Wrong Category (Fashion, Nearby, High Rating)
        const shopD = await Shop.create({
            name: 'Shop D (Wrong Category)',
            category: 'Fashion',
            rating: 4.5,
            location: { lat: 10.01, lng: 76.31 },
            ownerId: owner._id
        });

        // 5. Create Deals
        // Only Shop A gets a valid deal
        await Deal.create({
            shopId: shopA._id,
            title: '50% Off Laptops',
            discountPercentage: 50,
            startDate: new Date(),
            endDate: new Date(Date.now() + 86400000), // Tomorrow
            isActive: true
        });

        // Shop B gets a deal but should be filtered by rating
        await Deal.create({
            shopId: shopB._id,
            title: 'Cheap Phones',
            discountPercentage: 20,
            startDate: new Date(),
            endDate: new Date(Date.now() + 86400000),
            isActive: true
        });

        // Shop C gets a deal but is too far
        await Deal.create({
            shopId: shopC._id,
            title: 'Far Deal',
            discountPercentage: 90,
            startDate: new Date(),
            endDate: new Date(Date.now() + 86400000),
            isActive: true
        });

        console.log('Mock Data Created. Running Recommendation Logic...');

        // 6. Run Algorithm (Simulated logic from Controller)
        const candidates = await Shop.find({ category: { $in: user.viewedCategories } });
        const results = [];

        for (const shop of candidates) {
            const dist = calculateDistance(user.location.lat, user.location.lng, shop.location.lat, shop.location.lng);

            // Check Logic
            if (dist > 5) {
                console.log(`- Filtered ${shop.name}: Distance ${dist.toFixed(2)}km > 5km`);
                continue;
            }
            if (shop.rating < 3.5) {
                console.log(`- Filtered ${shop.name}: Rating ${shop.rating} < 3.5`);
                continue;
            }

            // Check Deal
            const deal = await Deal.findOne({ shopId: shop._id, isActive: true });
            if (deal) {
                results.push({ name: shop.name, distance: dist.toFixed(2), deal: deal.title });
            }
        }

        console.log('\n--- FINAL RECOMMENDATION RESULTS ---');
        console.log(JSON.stringify(results, null, 2));

        if (results.length === 1 && results[0].name.includes('Shop A')) {
            console.log('\nSUCCESS: Verification Passed! Correct shop recommended.');
        } else {
            console.log('\nFAILURE: Unexpected results.');
        }

        process.exit();
    } catch (err) {
        console.error(err);
        process.exit(1);
    }
};

runVerification();
