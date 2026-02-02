import { NextResponse } from 'next/server';
import connectToDatabase from '@/lib/db';
import Deal from '@/models/Deal';

export async function GET(
    request: Request,
    { params }: { params: Promise<{ id: string }> }
) {
    try {
        const { id } = await params;
        await connectToDatabase();

        // Only return active deals (isActive: true)
        // Optional: Filter by expiry date here?Frontend does a check but backend should too.
        const deals = await Deal.find({
            shopId: id,
            isActive: true,
            endDate: { $gte: new Date() }
        }).sort({ endDate: 1 });

        return NextResponse.json({ deals });
    } catch (err) {
        return NextResponse.json({ message: 'Internal Server Error' }, { status: 500 });
    }
}
