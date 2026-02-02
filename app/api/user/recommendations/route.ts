import { NextResponse } from 'next/server';
import connectToDatabase from '@/lib/db';
import User from '@/models/User';
import Shop from '@/models/Shop';
import { verifyJwt } from '@/lib/auth-utils';
import { cookies } from 'next/headers';

async function getAuthUser() {
    const token = (await cookies()).get('token')?.value;
    if (!token) return null;
    return verifyJwt(token);
}

export async function GET(req: Request) {
    try {
        const user = await getAuthUser();
        if (!user) {
            return NextResponse.json({ message: 'Unauthorized' }, { status: 401 });
        }

        await connectToDatabase();

        const dbUser = await User.findById(user.userId).populate('wishlist');

        if (!dbUser || dbUser.wishlist.length === 0) {
            // Fallback: Return top rated shops if no preferences
            const topShops = await Shop.find().sort({ ratingAvg: -1 }).limit(5);
            return NextResponse.json({ recommendations: topShops, reason: 'Top Rated' });
        }

        // Extract categories from wishlist
        const interestedCategories = new Set<string>();
        // @ts-ignore
        dbUser.wishlist.forEach((shop: any) => {
            if (shop.category) interestedCategories.add(shop.category);
        });

        const categoryArray = Array.from(interestedCategories);

        // Find other shops in these categories, excluding wishlist items
        const recommendations = await Shop.find({
            category: { $in: categoryArray },
            _id: { $nin: dbUser.wishlist }
        })
            .sort({ ratingAvg: -1 })
            .limit(10);

        return NextResponse.json({ recommendations, reason: 'Based on your wishlist' });

    } catch (err) {
        console.error(err);
        return NextResponse.json({ message: 'Internal Error' }, { status: 500 });
    }
}
