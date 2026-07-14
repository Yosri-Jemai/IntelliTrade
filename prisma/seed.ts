import { prisma } from '../lib/prisma';

async function main() {
    // 1. Update or create the regular employee user
    const employee = await prisma.user.upsert({
        where: { email: 'yosrii.jemaiii@gmail.com' },
        update: {
            password: '123456',
            role: 'employee', // ensure role is 'employee'
        },
        create: {
            email: 'yosrii.jemaiii@gmail.com',
            password: '123456',
            role: 'employee',
        },
    });
    console.log('Employee user:', employee.email, 'role:', employee.role);

    // 2. Update or create the admin user
    const admin = await prisma.user.upsert({
        where: { email: 'admin@oct.tn' },
        update: {
            password: 'admin123',
            role: 'admin',
        },
        create: {
            email: 'admin@oct.tn',
            password: 'admin123',
            role: 'admin',
        },
    });
    console.log('Admin user:', admin.email, 'role:', admin.role);
}

main()
    .catch((e) => {
        console.error('Seed error:', e);
        process.exit(1);
    })
    .finally(async () => {
        await prisma.$disconnect();
    });