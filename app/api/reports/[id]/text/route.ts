import { NextResponse } from 'next/server';
import { cookies } from 'next/headers';
import { prisma } from '@/lib/prisma';
import PDFParser from 'pdf2json';

interface PdfTextElement {
    R: { T: string }[];
}

interface PdfPage {
    Texts: PdfTextElement[];
}

interface PdfData {
    Pages: PdfPage[];
}

export async function GET(
    request: Request,
    { params }: { params: Promise<{ id: string }> }
) {
    try {
        const { id } = await params;
        const userId = (await cookies()).get('userId')?.value;
        if (!userId) {
            return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
        }

        const reportId = parseInt(id);
        if (isNaN(reportId)) {
            return NextResponse.json({ error: 'Invalid report ID' }, { status: 400 });
        }

        const report = await prisma.report.findUnique({
            where: { id: reportId },
            include: { workspaceReports: { select: { workspaceId: true } } },
        });

        if (!report) {
            return NextResponse.json({ error: 'Report not found' }, { status: 404 });
        }

        const numericUserId = parseInt(userId);

        // Permission checks
        const isOwner = report.userId === numericUserId;
        const user = await prisma.user.findUnique({ where: { id: numericUserId } });
        const isAdmin = user?.role === 'admin';
        let isMember = false;
        if (!isOwner && !isAdmin) {
            const workspaceIds = report.workspaceReports.map((wr) => wr.workspaceId);
            if (workspaceIds.length > 0) {
                const member = await prisma.workspaceMember.findFirst({
                    where: { userId: numericUserId, workspaceId: { in: workspaceIds } },
                });
                if (member) isMember = true;
            }
        }

        if (!isOwner && !isAdmin && !isMember) {
            return NextResponse.json({ error: 'Forbidden' }, { status: 403 });
        }

        // Extract text using pdf2json
        try {
            const pdfBuffer = Buffer.from(report.pdfData);
            const pdfParser = new PDFParser();

            const data = await new Promise<PdfData>((resolve, reject) => {
                pdfParser.on('pdfParser_dataReady', (data: PdfData) => resolve(data));
                pdfParser.on('pdfParser_dataError', (error) => reject(error));
                pdfParser.parseBuffer(pdfBuffer);
            });

            let text = '';
            if (data && data.Pages) {
                for (const page of data.Pages) {
                    for (const textElement of page.Texts) {
                        let content = textElement.R[0].T;
                        // Safely decode the URI-encoded text
                        try {
                            content = decodeURIComponent(content);
                        } catch {
                            // If decoding fails, keep the raw string (already decoded from PDF)
                            // but it might contain some escaped characters – we keep it as is.
                        }
                        text += content + ' ';
                    }
                    text += '\n';
                }
            }

            return NextResponse.json({ text: text.trim() });
        } catch (parseError: unknown) {
            console.error('PDF parsing error:', parseError);
            const errorMessage = parseError instanceof Error ? parseError.message : 'Unknown parsing error';
            return NextResponse.json({ error: `PDF parsing failed: ${errorMessage}` }, { status: 500 });
        }
    } catch (error: unknown) {
        console.error('Route error:', error);
        const errorMessage = error instanceof Error ? error.message : 'Unknown error';
        return NextResponse.json({ error: `Internal server error: ${errorMessage}` }, { status: 500 });
    }
}