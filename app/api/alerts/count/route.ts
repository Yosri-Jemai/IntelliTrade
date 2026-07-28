import { NextResponse } from 'next/server';
import { cookies } from 'next/headers';
import { prisma } from '@/lib/prisma';

async function getUserRole() {
    const userId = (await cookies()).get('userId')?.value;
    if (!userId) return null;
    const user = await prisma.user.findUnique({ where: { id: parseInt(userId) } });
    return user?.role || null;
}

export async function GET() {
    const role = await getUserRole();
    if (!role || (role !== 'admin' && role !== 'employee')) {
        return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }
    const result = await prisma.$queryRaw<{ count: number }[]>`
        SELECT COUNT(*)::int as count FROM alerts WHERE is_read = FALSE
    `;
    const count = result[0]?.count || 0;
    return NextResponse.json({ count });
}