const mongoose = require('mongoose');
const dotenv = require('dotenv');
const bcrypt = require('bcrypt');
const User = require('../models/User');
const Shop = require('../models/Shop');
const Deal = require('../models/Deal');

// Load environment variables
dotenv.config({ path: './.env' });

const seedData = async () => {
    try {
        // Apply DNS patch for Windows querySrv bug
        const dns = require('dns');
        dns.setServers(['8.8.8.8', '8.8.4.4']);

        // 1. Connect to Database
        await mongoose.connect(process.env.MONGODB_URI);
        console.log('MongoDB Connected for seeding...');

        // 2. Clear existing data (Optional - use with caution)
        await User.deleteMany({});
        await Shop.deleteMany({});
        await Deal.deleteMany({});
        console.log('Existing data cleared.');

        // 3. Create Password Hash
        const salt = await bcrypt.genSalt(10);
        const hashedPassword = await bcrypt.hash('password123', salt);

        // 4. Create Dummy Users
        const users = await User.insertMany([
            {
                name: 'Althaf ShopOwner',
                email: 'shop@example.com',
                password: hashedPassword,
                role: 'shop',
                location: { lat: 9.9312, lng: 76.2673 }
            },
            {
                name: 'John Customer',
                email: 'customer@example.com',
                password: hashedPassword,
                role: 'customer',
                location: { lat: 9.9312, lng: 76.2673 }
            }
        ]);

        const ownerId = users[0]._id;

        // 5. Create Dummy Shops
        const shops = await Shop.insertMany([
            {
                name: 'Tech Haven',
                categories: ['Electronics', 'Services'],
                rating: 4.8,
                location: { lat: 9.9382, lng: 76.2673 },
                ownerId: ownerId,
                shopImage: '/uploads/shops/tech_haven.png'
            },
            {
                name: 'Fashion Hub',
                categories: ['Fashion'],
                rating: 4.5,
                location: { lat: 9.9402, lng: 76.2703 },
                ownerId: ownerId,
                shopImage: '/uploads/shops/fashion_hub.png'
            },
            {
                name: 'Green Grocers',
                categories: ['Grocery', 'Food'],
                rating: 4.2,
                location: { lat: 9.9352, lng: 76.2653 },
                ownerId: ownerId,
                shopImage: '/uploads/shops/green_grocers.png'
            }
        ]);

        // 6. Create Dummy Deals
        await Deal.insertMany([
            {
                shopId: shops[0]._id,
                title: 'Grand Laptop Sale',
                description: 'Get up to 30% off on all luxury laptops this week.',
                discountPercentage: 30,
                startDate: new Date(),
                endDate: new Date(Date.now() + 7 * 24 * 60 * 60 * 1000), // 7 days from now
                dealImage: '/uploads/deals/default.png'
            },
            {
                shopId: shops[1]._id,
                title: 'Winter Collection Discount',
                description: 'Exclusive 50% discount on all winter arrivals.',
                discountPercentage: 50,
                startDate: new Date(),
                endDate: new Date(Date.now() + 10 * 24 * 60 * 60 * 1000),
                dealImage: '/uploads/deals/default.png'
            }
        ]);

        console.log('Database Seeded Successfully!');
        process.exit();
    } catch (error) {
        console.error(`Seeding failed: ${error.message}`);
        process.exit(1);
    }
};

seedData();
