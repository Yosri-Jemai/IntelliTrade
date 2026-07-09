import { NextResponse } from 'next/server';
import { cookies } from 'next/headers';
import { Prisma } from '@prisma/client';
import { prisma } from '@/lib/prisma';

export async function GET(request: Request) {
    const userId = (await cookies()).get('userId')?.value;
    if (!userId) {
        return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const { searchParams } = new URL(request.url);
    const search = searchParams.get('search') || '';

    // Build the where clause safely
    const where: Prisma.ReportWhereInput = {
        userId: parseInt(userId, 10), // ensure it's a number
    };

    if (search.trim() !== '') {
        where.question = {
            contains: search.trim(),
            mode: Prisma.QueryMode.insensitive, // use the enum for type safety
        };
    }

    const reports = await prisma.report.findMany({
        where,
        orderBy: { createdAt: 'desc' },
        select: {
            id: true,
            question: true,
            type: true,
            createdAt: true,
            filename: true,
        },
    });

    return NextResponse.json(reports);
}