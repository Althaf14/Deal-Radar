import { NextResponse } from 'next/server';
import connectToDatabase from '@/lib/db';
import Shop from '@/models/Shop';
import { verifyJwt } from '@/lib/auth-utils';
import { cookies } from 'next/headers';

// Helper to get authenticated user
async function getAuthUser() {
    const token = (await cookies()).get('token')?.value;
    if (!token) return null;
    const decoded = verifyJwt(token);
    return decoded;
}

export async function GET(req: Request) {
    try {
        const user = await getAuthUser();
        if (!user || user.role !== 'shop_owner') {
            return NextResponse.json({ message: 'Unauthorized' }, { status: 401 });
        }

        await connectToDatabase();
        const shop = await Shop.findOne({ ownerId: user.userId });

        if (!shop) {
            return NextResponse.json({ message: 'Shop not found' }, { status: 404 });
        }

        return NextResponse.json({ shop });
    } catch (error) {
        return NextResponse.json({ message: 'Internal Error' }, { status: 500 });
    }
}

export async function POST(req: Request) {
    try {
        const user = await getAuthUser();
        if (!user || user.role !== 'shop_owner') {
            return NextResponse.json({ message: 'Unauthorized' }, { status: 401 });
        }

        const { name, description, category, address, latitude, longitude, phone, images } = await req.json();

        if (!name || !category || !latitude || !longitude) {
            return NextResponse.json({ message: 'Missing required fields' }, { status: 400 });
        }

        await connectToDatabase();

        // Check if shop exists
        let shop = await Shop.findOne({ ownerId: user.userId });

        const shopData = {
            ownerId: user.userId,
            name,
            description,
            category,
            address,
            location: {
                type: 'Point',
                coordinates: [parseFloat(longitude), parseFloat(latitude)] // GeoJSON is [Lon, Lat]
            },
            phone,
            images: images || []
        };

        if (shop) {
            // Update
            shop = await Shop.findOneAndUpdate({ ownerId: user.userId }, shopData, { new: true });
        } else {
            // Create
            shop = new Shop(shopData);
            await shop.save();
        }

        return NextResponse.json({ message: 'Shop saved successfully', shop }, { status: 200 });
    } catch (error) {
        console.error('Shop Save Error:', error);
        return NextResponse.json({ message: 'Internal Error' }, { status: 500 });
    }
}
