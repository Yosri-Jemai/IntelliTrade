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
    const alerts = await prisma.$queryRaw`
        SELECT * FROM alerts ORDER BY detected_at DESC
    `;
    return NextResponse.json(alerts);
}

export async function POST(request: Request) {
    const role = await getUserRole();
    if (role !== 'admin') {
        return NextResponse.json({ error: 'Forbidden – Admin only' }, { status: 403 });
    }
    const { ids } = await request.json();
    if (ids && Array.isArray(ids) && ids.length > 0) {
        await prisma.$queryRaw`
            UPDATE alerts SET is_read = TRUE WHERE id = ANY(${ids}::int[])
        `;
    }
    return NextResponse.json({ success: true });
}