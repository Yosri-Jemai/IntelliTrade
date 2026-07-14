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

    const emailLogs = await prisma.emailLog.findMany({
        include: {
            user: { select: { email: true } },
            report: { select: { question: true, type: true } },
        },
        orderBy: { sentAt: 'desc' },
    });

    return NextResponse.json(emailLogs);
}