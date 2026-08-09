import { NextResponse } from 'next/server';
import { cookies } from 'next/headers'; // ✅ use next/headers
import { prisma } from '@/lib/prisma';

export async function POST(
    req: Request,
    { params }: { params: Promise<{ id: string }> }
) {
    try {
        const { id } = await params;
        const userId = parseInt((await cookies()).get('userId')?.value || '');
        if (!userId) throw new Error();

        const { reportId } = await req.json();

        const member = await prisma.workspaceMember.findFirst({
            where: { workspaceId: parseInt(id), userId },
        });
        if (!member) return NextResponse.json({ error: 'Forbidden' }, { status: 403 });

        await prisma.workspaceReport.create({
            data: { workspaceId: parseInt(id), reportId },
        });

        // Extract the cookie value to forward
        const cookieValue = (await cookies()).get('userId')?.value || '';

        // Trigger n8n workflow with the cookie
        fetch('http://localhost:5678/webhook/workspace-report-added', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({
                workspaceId: parseInt(id),
                reportId,
                cookie: `userId=${cookieValue}`, // ✅ forward as a cookie header string
            }),
        }).catch(console.error);

        return NextResponse.json({ success: true });
    } catch {
        return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }
}