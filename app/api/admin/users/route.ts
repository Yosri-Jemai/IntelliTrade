import { NextResponse } from 'next/server';
import { cookies } from 'next/headers';
import { prisma } from '@/lib/prisma';

async function isAdmin() {
    const userId = (await cookies()).get('userId')?.value;
    if (!userId) return false;
    const user = await prisma.user.findUnique({ where: { id: parseInt(userId) } });
    return user?.role === 'admin';
}

export async function GET() {
    if (!(await isAdmin())) {
        return NextResponse.json({ error: 'Forbidden' }, { status: 403 });
    }

    const currentUserId = parseInt((await cookies()).get('userId')?.value || '0');

    // Exclude the current admin from the list
    const users = await prisma.user.findMany({
        where: {
            id: { not: currentUserId },
        },
        select: {
            id: true,
            email: true,
            role: true,
            createdAt: true,
            _count: {
                select: { reports: true },
            },
        },
    });

    return NextResponse.json(users);
}

export async function POST(request: Request) {
    if (!(await isAdmin())) {
        return NextResponse.json({ error: 'Forbidden' }, { status: 403 });
    }

    const { email, password, role } = await request.json();

    if (!email || !password || !role) {
        return NextResponse.json({ error: 'Missing fields' }, { status: 400 });
    }

    const existing = await prisma.user.findUnique({ where: { email } });
    if (existing) {
        return NextResponse.json({ error: 'User already exists' }, { status: 400 });
    }

    const user = await prisma.user.create({
        data: { email, password, role },
    });

    return NextResponse.json({ id: user.id, email: user.email, role: user.role });
}

export async function DELETE(request: Request) {
    if (!(await isAdmin())) {
        return NextResponse.json({ error: 'Forbidden' }, { status: 403 });
    }

    const { id } = await request.json();
    const currentUserId = parseInt((await cookies()).get('userId')?.value || '0');

    // Prevent self-deletion
    if (id === currentUserId) {
        return NextResponse.json({ error: 'Vous ne pouvez pas supprimer votre propre compte.' }, { status: 400 });
    }

    await prisma.user.delete({ where: { id: parseInt(id) } });
    return NextResponse.json({ success: true });
}