import { NextResponse } from 'next/server';
import connectToDatabase from '@/lib/db';
import Shop from '@/models/Shop';
import User from '@/models/User';
import { getAuthUser } from '@/lib/auth-utils';

export async function GET(req: Request) {
    try {
        const { searchParams } = new URL(req.url);
        const lat = searchParams.get('lat');
        const lng = searchParams.get('lng');
        const limit = parseInt(searchParams.get('limit') || '4');

        await connectToDatabase();

        let recommendedShops = [];
        let interestTerms: string[] = [];

        // 1. Get User Interests
        const authUser = await getAuthUser();
        if (authUser) {
            const user = await User.findById(authUser.userId);
            if (user && user.searchHistory && user.searchHistory.length > 0) {
                // Simple frequency map
                const termCounts: { [key: string]: number } = {};
                user.searchHistory.forEach(item => {
                    const term = item.term.toLowerCase().trim();
                    termCounts[term] = (termCounts[term] || 0) + 1;
                });
                // Get top 3 terms
                interestTerms = Object.entries(termCounts)
                    .sort((a, b) => b[1] - a[1])
                    .slice(0, 3)
                    .map(([term]) => term);
            }
        }

        // 2. Build Query
        let query: any = {};

        // Geolocation filter (always apply if available)
        if (lat && lng) {
            query.location = {
                $near: {
                    $geometry: {
                        type: 'Point',
                        coordinates: [parseFloat(lng), parseFloat(lat)],
                    },
                    $maxDistance: 50000, // 50km radius for recommendations
                },
            };
        }

        // Apply interests if found
        if (interestTerms.length > 0) {
            // Find shops that match ANY of the interest terms in category or name
            query.$or = [
                { category: { $in: interestTerms.map(t => new RegExp(t, 'i')) } },
                { name: { $in: interestTerms.map(t => new RegExp(t, 'i')) } } // Less likely but good to have
            ];
        } else {
            // Fallback: Random/Latest shops if no history
            // We can just rely on location sort + limit
        }

        recommendedShops = await Shop.find(query).limit(limit);

        // If not enough recommendations, fill with generic nearby shops
        if (recommendedShops.length < limit && lat && lng) {
            const existingIds = recommendedShops.map(s => s._id);
            const moreShops = await Shop.find({
                _id: { $nin: existingIds },
                location: {
                    $near: {
                        $geometry: {
                            type: 'Point',
                            coordinates: [parseFloat(lng), parseFloat(lat)],
                        },
                        $maxDistance: 50000,
                    },
                }
            }).limit(limit - recommendedShops.length);

            recommendedShops = [...recommendedShops, ...moreShops];
        }

        return NextResponse.json({ shops: recommendedShops, interests: interestTerms });
    } catch (error) {
        console.error('Recommendation Error:', error);
        return NextResponse.json({ message: 'Error fetching recommendations' }, { status: 500 });
    }
}
