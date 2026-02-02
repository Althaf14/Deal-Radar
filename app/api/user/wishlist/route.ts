import { NextResponse } from 'next/server';
import connectToDatabase from '@/lib/db';
import User from '@/models/User';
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
        if (!user) {
            return NextResponse.json({ message: 'Unauthorized' }, { status: 401 });
        }

        const { shopId } = await req.json();

        if (!shopId) {
            return NextResponse.json({ message: 'Shop ID required' }, { status: 400 });
        }

        await connectToDatabase();

        const dbUser: any = await User.findById(user.userId);
        if (!dbUser) {
            return NextResponse.json({ message: 'User not found' }, { status: 404 });
        }

        const isWhitelisted = dbUser.wishlist.includes(shopId);

        if (isWhitelisted) {
            // Remove
            dbUser.wishlist.pull(shopId);
        } else {
            // Add
            dbUser.wishlist.push(shopId);
        }

        await dbUser.save();

        return NextResponse.json({
            message: isWhitelisted ? 'Removed from wishlist' : 'Added to wishlist',
            isWishlisted: !isWhitelisted
        });
    } catch (err) {
        console.error(err);
        return NextResponse.json({ message: 'Internal Error' }, { status: 500 });
    }
}

export async function GET(req: Request) {
    try {
        const user = await getAuthUser();
        if (!user) {
            return NextResponse.json({ message: 'Unauthorized' }, { status: 401 });
        }

        await connectToDatabase();

        const dbUser: any = await User.findById(user.userId).populate('wishlist');
        if (!dbUser) {
            return NextResponse.json({ message: 'User not found' }, { status: 404 });
        }

        return NextResponse.json({ wishlist: dbUser.wishlist });
    } catch (err) {
        console.error(err);
        return NextResponse.json({ message: 'Internal Error' }, { status: 500 });
    }
}
