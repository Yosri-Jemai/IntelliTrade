import { NextResponse } from 'next/server';
import { cookies } from 'next/headers';
import { prisma } from '@/lib/prisma';

export async function POST(request: Request) {
    try {
        const { email, password } = await request.json();
        console.log('🔐 Login attempt:', email);

        const user = await prisma.user.findUnique({ where: { email } });
        if (!user || user.password !== password) {
            console.log('❌ Invalid credentials');
            return NextResponse.json({ error: 'Invalid credentials' }, { status: 401 });
        }

        const cookieStore = await cookies();
        cookieStore.set('userId', String(user.id), {
            httpOnly: true,
            secure: false, // force false for local dev
            path: '/',
            maxAge: 60 * 60 * 24 * 7,
            sameSite: 'lax',
        });

        console.log('✅ Cookie set for userId:', user.id);
        // Log the actual Set-Cookie header for debugging
        const setCookieHeader = cookieStore.toString();
        console.log('📤 Set-Cookie header:', setCookieHeader);

        return NextResponse.json({ success: true });
    } catch (error) {
        console.error('Login error:', error);
        return NextResponse.json({ error: 'Internal error' }, { status: 500 });
    }
}