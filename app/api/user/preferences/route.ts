import { NextResponse } from 'next/server';
import connectToDatabase from '@/lib/db';
import User from '@/models/User';
import { getAuthUser } from '@/lib/auth-utils';
import mongoose from 'mongoose';

// GET: Retrieve user interests (derived from search history)
export async function GET(req: Request) {
    try {
        const authUser = await getAuthUser();
        if (!authUser) {
            return NextResponse.json({ interests: [] });
        }

        await connectToDatabase();
        const user = await User.findById(authUser.userId);

        if (!user || !user.searchHistory) {
            return NextResponse.json({ interests: [] });
        }

        // Aggregate unique search terms, weighted by recency (simple frequency for now)
        const termCounts: { [key: string]: number } = {};
        user.searchHistory.forEach(item => {
            const term = item.term.toLowerCase().trim();
            termCounts[term] = (termCounts[term] || 0) + 1;
        });

        // Sort by frequency
        const interests = Object.entries(termCounts)
            .sort((a, b) => b[1] - a[1])
            .map(([term]) => term)
            .slice(0, 5); // Top 5 interests

        return NextResponse.json({ interests });
    } catch (error) {
        console.error('Preferences GET Error:', error);
        return NextResponse.json({ message: 'Error fetching preferences' }, { status: 500 });
    }
}

// POST: Add a new search term to history
export async function POST(req: Request) {
    try {
        const authUser = await getAuthUser();
        if (!authUser) {
            // For public users, we can't save to DB easily without session tracking.
            // For this MVP, we only track logged-in users.
            return NextResponse.json({ message: 'User not logged in' }, { status: 200 });
        }

        const { term } = await req.json();
        if (!term || typeof term !== 'string' || term.trim() === '') {
            return NextResponse.json({ message: 'Invalid term' }, { status: 400 });
        }

        await connectToDatabase();

        // Push to history and slice to keep only last 10 items
        await User.findByIdAndUpdate(authUser.userId, {
            $push: {
                searchHistory: {
                    $each: [{ term: term.trim(), timestamp: new Date() }],
                    $slice: -10
                }
            }
        });

        return NextResponse.json({ message: 'Preference updated' });
    } catch (error) {
        console.error('Preferences POST Error:', error);
        return NextResponse.json({ message: 'Error updating preferences' }, { status: 500 });
    }
}
