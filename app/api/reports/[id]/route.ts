// app/api/reports/[id]/route.ts
import { NextResponse } from 'next/server';
import { cookies } from 'next/headers';
import { prisma } from '@/lib/prisma';

export async function GET(
    request: Request,
    { params }: { params: Promise<{ id: string }> | { id: string } }
) {
    try {
        const resolvedParams = await Promise.resolve(params);
        const id = resolvedParams.id;

        const userId = (await cookies()).get('userId')?.value;
        if (!userId) {
            return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
        }

        const reportId = parseInt(id);
        if (isNaN(reportId)) {
            return NextResponse.json({ error: 'Invalid report ID' }, { status: 400 });
        }

        // Check if the user is an admin
        const user = await prisma.user.findUnique({ where: { id: parseInt(userId) } });
        const isAdmin = user?.role === 'admin';

        // If admin, skip the userId check – allow access to any report
        const where = isAdmin
            ? { id: reportId }
            : { id: reportId, userId: parseInt(userId) };

        const report = await prisma.report.findFirst({ where });

        if (!report) {
            return NextResponse.json({ error: 'Report not found' }, { status: 404 });
        }

        return new NextResponse(report.pdfData, {
            headers: {
                'Content-Type': 'application/pdf',
                'Content-Disposition': `inline; filename="${report.filename}"`,
            },
        });
    } catch (error) {
        console.error('Error fetching report:', error);
        return NextResponse.json({ error: 'Internal server error' }, { status: 500 });
    }
}