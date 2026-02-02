import { NextResponse } from 'next/server';
import connectToDatabase from '@/lib/db';
import Review from '@/models/Review';
import Shop from '@/models/Shop';
import { verifyJwt } from '@/lib/auth-utils';
import { cookies } from 'next/headers';
import mongoose from 'mongoose';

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

        const { shopId, rating, comment } = await req.json();

        if (!shopId || !rating || !comment) {
            return NextResponse.json({ message: 'Missing fields' }, { status: 400 });
        }

        await connectToDatabase();

        // Prevent duplicate reviews? Prompt doesn't specify, but good practice.
        // For now, allow multiple reviews or assume frontend blocks it.

        const newReview = new Review({
            shopId,
            userId: user.userId,
            rating: Number(rating),
            comment
        });

        await newReview.save();

        // Recalculate Average Rating
        const stats = await Review.aggregate([
            { $match: { shopId: new mongoose.Types.ObjectId(shopId) } },
            {
                $group: {
                    _id: '$shopId',
                    avgRating: { $avg: '$rating' },
                    count: { $sum: 1 }
                }
            }
        ]);

        if (stats.length > 0) {
            await Shop.findByIdAndUpdate(shopId, {
                ratingAvg: stats[0].avgRating.toFixed(1),
                ratingCount: stats[0].count
            });
        }

        return NextResponse.json({ message: 'Review added', review: newReview }, { status: 201 });
    } catch (err) {
        console.error(err);
        return NextResponse.json({ message: 'Internal Error' }, { status: 500 });
    }
}

export async function GET(req: Request) {
    try {
        const { searchParams } = new URL(req.url);
        const shopId = searchParams.get('shopId');
        const myReviews = searchParams.get('my');

        await connectToDatabase();

        let query: any = {};

        if (myReviews === 'true') {
            const user = await getAuthUser();
            if (!user) return NextResponse.json({ message: 'Unauthorized' }, { status: 401 });
            query.userId = user.userId;
        } else if (shopId) {
            query.shopId = shopId;
        } else {
            return NextResponse.json({ message: 'Shop ID or "my=true" required' }, { status: 400 });
        }

        const reviews = await Review.find(query)
            .populate('userId', 'name')
            .populate('shopId', 'name') // Populate shop name for "My Reviews"
            .sort({ createdAt: -1 });

        return NextResponse.json({ reviews });
    } catch (err) {
        return NextResponse.json({ message: 'Internal Error' }, { status: 500 });
    }
}
