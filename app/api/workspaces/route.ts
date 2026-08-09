import { NextResponse } from 'next/server';
import { cookies } from 'next/headers';
import { prisma } from '@/lib/prisma';

async function getUserId() {
    const userId = (await cookies()).get('userId')?.value;
    if (!userId) throw new Error('Unauthorized');
    return parseInt(userId);
}

export async function GET() {
    try {
        const userId = await getUserId();
        const workspaces = await prisma.workspace.findMany({
            where: { members: { some: { userId } } },
            include: {
                members: { include: { user: true } },
                reports: { include: { report: true } },
                insights: { orderBy: { createdAt: 'desc' }, take: 5 },
            },
        });
        return NextResponse.json(workspaces);
    } catch {
        return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }
}

export async function POST(request: Request) {
    try {
        const userId = await getUserId();
        const { name, description } = await request.json();
        if (!name) return NextResponse.json({ error: 'Name required' }, { status: 400 });
        const workspace = await prisma.workspace.create({
            data: {
                name,
                description,
                ownerId: userId,
                members: { create: { userId, role: 'admin' } },
            },
        });
        return NextResponse.json(workspace);
    } catch {
        return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }
}