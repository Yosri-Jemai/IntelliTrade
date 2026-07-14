import { NextResponse } from 'next/server';
import { cookies } from 'next/headers';
import { prisma } from '@/lib/prisma';

export async function POST(request: Request) {
    const userId = (await cookies()).get('userId')?.value;
    if (!userId) {
        return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const { reportId, recipient } = await request.json();

    await prisma.emailLog.create({
        data: {
            userId: parseInt(userId),
            reportId: parseInt(reportId),
            recipient,
        },
    });

    return NextResponse.json({ success: true });
}