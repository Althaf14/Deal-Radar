import { NextResponse } from 'next/server';
import connectToDatabase from '@/lib/db';
import mongoose from 'mongoose';

export async function GET() {
    try {
        await connectToDatabase();
        const state = mongoose.connection.readyState;
        const states = {
            0: 'disconnected',
            1: 'connected',
            2: 'connecting',
            3: 'disconnecting',
        };
        return NextResponse.json({
            status: 'success',
            message: 'Database connection successful',
            state: states[state] || state
        });
    } catch (error: any) {
        console.error('DB Test Error:', error);
        return NextResponse.json({
            status: 'error',
            message: error.message,
            code: error.code,
            codeName: error.codeName
        }, { status: 500 });
    }
}
