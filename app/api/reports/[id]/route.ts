import { NextResponse } from 'next/server';
import { cookies } from 'next/headers';
import { prisma } from '@/lib/prisma';

interface ReportPdfData {
    pdfData: Buffer | Uint8Array;
    filename: string;
}

// Helper to get an ArrayBuffer from Buffer/Uint8Array
function toArrayBuffer(data: Buffer | Uint8Array): ArrayBuffer {
    // Buffer and Uint8Array both have .buffer (ArrayBufferLike)
    // We need to ensure we get a proper ArrayBuffer, not SharedArrayBuffer.
    // .slice() returns a new ArrayBuffer (not SharedArrayBuffer)
    const buf = data.buffer;
    if (buf instanceof ArrayBuffer) {
        // If the buffer is a view into a larger buffer, slice the exact bytes
        return buf.slice(data.byteOffset, data.byteOffset + data.byteLength);
    }
    // Fallback: convert to Uint8Array and get its buffer (copy)
    const copy = new Uint8Array(data);
    return copy.buffer;
}

// Helper to serve the PDF – now using an ArrayBuffer
function servePdf(report: ReportPdfData) {
    const arrayBuffer = toArrayBuffer(report.pdfData);
    const blob = new Blob([arrayBuffer], { type: 'application/pdf' });
    return new NextResponse(blob, {
        headers: {
            'Content-Type': 'application/pdf',
            'Content-Disposition': `inline; filename="${report.filename}"`,
        },
    });
}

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

        const numericUserId = parseInt(userId);

        const report = await prisma.report.findUnique({
            where: { id: reportId },
            include: {
                workspaceReports: {
                    select: { workspaceId: true },
                },
            },
        });

        if (!report) {
            return NextResponse.json({ error: 'Report not found' }, { status: 404 });
        }

        // 1. Owner
        if (report.userId === numericUserId) {
            return servePdf(report);
        }

        // 2. Admin
        const user = await prisma.user.findUnique({ where: { id: numericUserId } });
        if (user?.role === 'admin') {
            return servePdf(report);
        }

        // 3. Workspace member
        const workspaceIds = report.workspaceReports.map((wr) => wr.workspaceId);
        if (workspaceIds.length > 0) {
            const member = await prisma.workspaceMember.findFirst({
                where: {
                    userId: numericUserId,
                    workspaceId: { in: workspaceIds },
                },
            });
            if (member) {
                return servePdf(report);
            }
        }

        return NextResponse.json({ error: 'Forbidden' }, { status: 403 });
    } catch (error) {
        console.error('Error fetching report:', error);
        return NextResponse.json({ error: 'Internal server error' }, { status: 500 });
    }
}