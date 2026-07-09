import { NextResponse } from 'next/server';
import { cookies } from 'next/headers';
import { prisma } from '@/lib/prisma';

export async function GET(
    request: Request,
    { params }: { params: Promise<{ id: string }> | { id: string } }
) {
    try {
        // Handle both sync and async params
        const resolvedParams = await Promise.resolve(params);
        const id = resolvedParams.id;

        console.log('📄 Requested report ID:', id);

        const userId = (await cookies()).get('userId')?.value;
        if (!userId) {
            console.log('No userId cookie found');
            return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
        }

        const reportId = parseInt(id);
        if (isNaN(reportId)) {
            console.log('Invalid report ID:', id);
            return NextResponse.json({ error: 'Invalid report ID' }, { status: 400 });
        }

        console.log(`🔍 Looking for report ${reportId} for user ${userId}`);

        const report = await prisma.report.findFirst({
            where: {
                id: reportId,
                userId: parseInt(userId),
            },
        });

        if (!report) {
            console.log('Report not found');
            return NextResponse.json({ error: 'Report not found' }, { status: 404 });
        }

        console.log('✅ Report found, serving PDF');

        // Return the PDF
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