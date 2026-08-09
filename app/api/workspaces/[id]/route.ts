import { NextResponse } from 'next/server';
import { cookies } from 'next/headers';
import { prisma } from '@/lib/prisma';

export async function GET(
    req: Request,
    { params }: { params: Promise<{ id: string }> }
) {
    try {
        const { id } = await params;
        const userId = parseInt((await cookies()).get('userId')?.value || '');
        if (!userId) throw new Error();

        const workspace = await prisma.workspace.findFirst({
            where: { id: parseInt(id), members: { some: { userId } } },
            include: {
                members: { include: { user: true } },
                reports: { include: { report: true } },
                insights: { orderBy: { createdAt: 'desc' } },
            },
        });
        if (!workspace) {
            return NextResponse.json({ error: 'Workspace not found' }, { status: 404 });
        }
        return NextResponse.json(workspace);
    } catch {
        return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }
}