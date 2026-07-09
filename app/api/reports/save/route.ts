import { NextResponse } from 'next/server';
import { cookies } from 'next/headers';
import { prisma } from '@/lib/prisma';

export async function POST(request: Request) {
    const userId = (await cookies()).get('userId')?.value;
    if (!userId) {
        return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const { question, type, pdfBase64, filename } = await request.json();
    const pdfBuffer = Buffer.from(pdfBase64, 'base64');

    const report = await prisma.report.create({
        data: {
            userId: parseInt(userId),
            question,
            type,
            pdfData: pdfBuffer,
            filename,
        },
    });

    return NextResponse.json({ reportId: report.id });
}