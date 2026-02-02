import { NextResponse } from 'next/server';
import connectToDatabase from '@/lib/db';
import User from '@/models/User';
import Shop from '@/models/Shop';
import { hashPassword } from '@/lib/auth-utils';
import mongoose from 'mongoose';

export async function GET() {
    try {
        await connectToDatabase();

        // 1. Create a Seed Shop Owner
        const email = 'seed_owner@example.com';
        let user = await User.findOne({ email });

        if (!user) {
            const { salt, hash } = hashPassword('password123');
            user = new User({
                name: 'Seed Owner',
                email,
                passwordHash: hash,
                salt,
                role: 'shop_owner'
            });
            await user.save();
        }

        // 2. Create Dummy Shops
        // Kochi coordinates approx: 10.015, 76.335
        const shopsData = [
            {
                name: 'Spice Garden',
                category: 'Food & Dining',
                desc: 'Authentic Kerala spices and cuisine.',
                lat: 10.016,
                lng: 76.336,
                img: 'https://images.unsplash.com/photo-1596040033229-a9821ebd058d?w=800'
            },
            {
                name: 'Tech Haven',
                category: 'Electronics',
                desc: 'Latest gadgets and repairs.',
                lat: 10.014,
                lng: 76.334,
                img: 'https://images.unsplash.com/photo-1550009158-9ebf69173e03?w=800'
            },
            {
                name: 'Urban Trends',
                category: 'Fashion & Clothing',
                desc: 'Modern fashion for everyone.',
                lat: 10.018,
                lng: 76.332,
                img: 'https://images.unsplash.com/photo-1441986300917-64674bd600d8?w=800'
            },
            {
                name: 'Green Grocer',
                category: 'Groceries',
                desc: 'Fresh organic vegetables daily.',
                lat: 10.012,
                lng: 76.338,
                img: 'https://images.unsplash.com/photo-1542838132-92c53300491e?w=800'
            },
            {
                name: 'Cafe Kochi',
                category: 'Food & Dining',
                desc: 'Best coffee in town.',
                lat: 10.015,
                lng: 76.335,
                img: 'https://images.unsplash.com/photo-1509042239860-f550ce710b93?w=800'
            }
        ];

        let createdCount = 0;

        for (const s of shopsData) {
            // Check if shop exists by name to avoid duplicates
            const existing = await Shop.findOne({ name: s.name });
            if (!existing) {
                // Since ownerId is unique in schema, we might hit error if we reuse same user.
                // Schema said: ownerId: { ... unique: true }
                // So we need unique owners for each shop or remove unique constraint.
                // Let's create a new dummy user for EACH shop to be safe.

                const uniqueEmail = `owner_${s.name.replace(/\s/g, '').toLowerCase()}@example.com`;
                let shopOwner = await User.findOne({ email: uniqueEmail });

                if (!shopOwner) {
                    const { salt, hash } = hashPassword('password123');
                    shopOwner = new User({
                        name: `Owner of ${s.name}`,
                        email: uniqueEmail,
                        passwordHash: hash,
                        salt,
                        role: 'shop_owner'
                    });
                    await shopOwner.save();
                }

                await Shop.create({
                    ownerId: shopOwner._id,
                    name: s.name,
                    description: s.desc,
                    category: s.category,
                    address: 'Kochi, Kerala',
                    phone: '9876543210',
                    location: {
                        type: 'Point',
                        coordinates: [s.lng, s.lat]
                    },
                    images: [s.img],
                    ratingAvg: (3 + Math.random() * 2).toFixed(1),
                    ratingCount: Math.floor(Math.random() * 100)
                });
                createdCount++;
            }
        }

        return NextResponse.json({ message: `Seeding complete. Created ${createdCount} new shops.` });
    } catch (error) {
        console.error('Seeding Error:', error);
        return NextResponse.json({ message: 'Seeding Failed', error: String(error) }, { status: 500 });
    }
}
