import { NextResponse } from 'next/server';
import connectToDatabase from '@/lib/db';
import Deal from '@/models/Deal';
import Shop from '@/models/Shop'; // To verify ownership
import { verifyJwt } from '@/lib/auth-utils';
import { cookies } from 'next/headers';

async function getAuthUser() {
    const token = (await cookies()).get('token')?.value;
    if (!token) return null;
    return verifyJwt(token);
}

export async function POST(req: Request) {
    try {
        const user = await getAuthUser();
        if (!user || user.role !== 'shop_owner') {
            return NextResponse.json({ message: 'Unauthorized' }, { status: 401 });
        }

        const { title, description, originalPrice, discountedPrice, discountPercentage, startDate, endDate } = await req.json();

        if (!title || !startDate || !endDate || !discountPercentage) {
            return NextResponse.json({ message: 'Missing required fields' }, { status: 400 });
        }

        if (new Date(startDate) >= new Date(endDate)) {
            return NextResponse.json({ message: 'End date must be after start date' }, { status: 400 });
        }

        await connectToDatabase();

        // Find the shop owned by this user
        const shop = await Shop.findOne({ ownerId: user.userId });
        if (!shop) {
            return NextResponse.json({ message: 'Shop profile not found. Please create a shop first.' }, { status: 404 });
        }

        const newDeal = new Deal({
            shopId: shop._id,
            title,
            description,
            originalPrice,
            discountedPrice,
            discountPercentage,
            startDate: new Date(startDate),
            endDate: new Date(endDate),
        });

        await newDeal.save();

        return NextResponse.json({ message: 'Deal created', deal: newDeal }, { status: 201 });
    } catch (err) {
        console.error(err);
        return NextResponse.json({ message: 'Internal Error' }, { status: 500 });
    }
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
            return NextResponse.json({ deals: [] });
        }

        const deals = await Deal.find({ shopId: shop._id }).sort({ createdAt: -1 });
        return NextResponse.json({ deals });
    } catch (err) {
        return NextResponse.json({ message: 'Internal Error' }, { status: 500 });
    }
}
