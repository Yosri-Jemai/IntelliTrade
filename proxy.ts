import { NextResponse } from 'next/server';
import type { NextRequest } from 'next/server';

export function proxy(request: NextRequest) {
    const userId = request.cookies.get('userId')?.value;
    const path = request.nextUrl.pathname;

    // Special handling for root
    if (path === '/') {
        if (userId) {
            return NextResponse.redirect(new URL('/home', request.url));
        } else {
            return NextResponse.redirect(new URL('/login', request.url));
        }
    }

    // Allow login page always
    if (path === '/login') {
        if (userId) {
            // If already logged in, redirect to home
            return NextResponse.redirect(new URL('/home', request.url));
        }
        return NextResponse.next();
    }

    // Protect these routes
    const protectedPaths = ['/generate', '/history', '/api/reports', '/admin'];
    const isProtected = protectedPaths.some(p => path.startsWith(p));

    if (isProtected && !userId) {
        return NextResponse.redirect(new URL('/login', request.url));
    }

    return NextResponse.next();
}

export const config = {
    matcher: ['/', '/login', '/home', '/generate', '/history', '/view/:path*', '/api/reports/:path*'],
};