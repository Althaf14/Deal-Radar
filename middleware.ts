import { NextResponse } from 'next/server';
import type { NextRequest } from 'next/server';
import { jwtVerify } from 'jose';

export async function middleware(request: NextRequest) {
    const token = request.cookies.get('token')?.value;

    // Paths that require authentication
    if (request.nextUrl.pathname.startsWith('/dashboard')) {
        if (!token) {
            return NextResponse.redirect(new URL('/login', request.url));
        }

        try {
            const secret = new TextEncoder().encode(
                process.env.JWT_SECRET || 'fallback_secret'
            );
            const { payload } = await jwtVerify(token, secret);

            // Optional: Check role based on path?
            // e.g. if (payload.role !== 'seller' && request.nextUrl.pathname.startsWith('/dashboard/shop'))

            return NextResponse.next();
        } catch (err) {
            // Invalid token
            return NextResponse.redirect(new URL('/login', request.url));
        }
    }

    return NextResponse.next();
}

export const config = {
    matcher: ['/dashboard/:path*'],
};
