import { NextResponse } from 'next/server';
import { cookies } from 'next/headers';
import { prisma } from '@/lib/prisma';

async function isAdmin() {
    const userId = (await cookies()).get('userId')?.value;
    if (!userId) return false;
    const user = await prisma.user.findUnique({ where: { id: parseInt(userId) } });
    return user?.role === 'admin';
}

export async function GET() {
    try {
        if (!(await isAdmin())) {
            return NextResponse.json({ error: 'Forbidden' }, { status: 403 });
        }

        const totalUsers = await prisma.user.count();
        const totalReports = await prisma.report.count();
        // If EmailLog table doesn't exist, count will fail – catch gracefully
        let totalEmails = 0;
        try {
            totalEmails = await prisma.emailLog.count();
        } catch {
            // table might not exist yet – ignore
        }

        const thirtyDaysAgo = new Date();
        thirtyDaysAgo.setDate(thirtyDaysAgo.getDate() - 30);

        // Use type-safe raw queries
        const reportsByDay: any[] = await prisma.$queryRaw`
      SELECT DATE("createdAt") as date, COUNT(*)::int as count
      FROM "Report"
      WHERE "createdAt" >= ${thirtyDaysAgo}
      GROUP BY DATE("createdAt")
      ORDER BY DATE("createdAt") ASC
    `;

        const reportsByType: any[] = await prisma.$queryRaw`
      SELECT type, COUNT(*)::int as count
      FROM "Report"
      GROUP BY type
    `;

        const sevenDaysAgo = new Date();
        sevenDaysAgo.setDate(sevenDaysAgo.getDate() - 7);
        const activeUsers = await prisma.user.count({
            where: {
                reports: {
                    some: {
                        createdAt: { gte: sevenDaysAgo },
                    },
                },
            },
        });

        return NextResponse.json({
            totalUsers,
            totalReports,
            totalEmails,
            activeUsers,
            reportsByDay: reportsByDay.map((row: any) => ({
                date: row.date instanceof Date ? row.date.toISOString().split('T')[0] : row.date,
                count: Number(row.count),
            })),
            reportsByType: reportsByType.map((row: any) => ({
                type: row.type,
                count: Number(row.count),
            })),
        });
    } catch (error) {
        console.error('Stats error:', error);
        return NextResponse.json({ error: 'Internal server error' }, { status: 500 });
    }
}