import { NextResponse } from 'next/server';
import connectToDatabase from '@/lib/db';
import Shop from '@/models/Shop';

export async function GET(req: Request) {
    console.log('API: /api/shops-search hit');
    try {
        const { searchParams } = new URL(req.url);
        const lat = searchParams.get('lat');
        const lng = searchParams.get('lng');
        const radiusKm = searchParams.get('radius') || '10'; // Default 10km
        const category = searchParams.get('category');

        await connectToDatabase();

        let query: any = {};

        if (category) {
            query.category = { $regex: category, $options: 'i' };
        }

        if (lat && lng) {
            const radiusInMeters = parseFloat(radiusKm) * 1000;
            query.location = {
                $near: {
                    $geometry: {
                        type: 'Point',
                        coordinates: [parseFloat(lng), parseFloat(lat)],
                    },
                    $maxDistance: radiusInMeters,
                },
            };
        }

        const shops = await Shop.find(query).limit(20);

        return NextResponse.json({ shops });
    } catch (err) {
        console.error('Search Error:', err);
        return NextResponse.json({ message: 'Internal Server Error' }, { status: 500 });
    }
}
