import { NextResponse } from 'next/server';
import { cookies } from 'next/headers';
import { prisma } from '@/lib/prisma';

export async function POST(
    req: Request,
    { params }: { params: Promise<{ id: string }> }
) {
    try {
        const { id } = await params;
        const userId = parseInt((await cookies()).get('userId')?.value || '');
        if (!userId) throw new Error();
        const { email, role } = await req.json();

        const membership = await prisma.workspaceMember.findFirst({
            where: { workspaceId: parseInt(id), userId, role: 'admin' },
        });
        if (!membership) return NextResponse.json({ error: 'Forbidden' }, { status: 403 });

        const userToAdd = await prisma.user.findUnique({ where: { email } });
        if (!userToAdd) return NextResponse.json({ error: 'User not found' }, { status: 404 });

        await prisma.workspaceMember.create({
            data: { workspaceId: parseInt(id), userId: userToAdd.id, role: role || 'viewer' },
        });
        return NextResponse.json({ success: true });
    } catch {
        return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }
}