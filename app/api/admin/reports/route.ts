// app/api/admin/reports/route.ts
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

    const reports = await prisma.report.findMany({
        include: {
            user: {
                select: { email: true, role: true },
            },
        },
        orderBy: { createdAt: 'desc' },
    });

    return NextResponse.json(reports);
}