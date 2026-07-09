import { prisma } from '../lib/prisma'; // adjust path if needed

async function main() {
    const user = await prisma.user.upsert({
        where: { email: 'yosrii.jemaiii@gmail.com' },
        update: {},
        create: {
            email: 'yosrii.jemaiii@gmail.com',
            password: '123456',
            role: 'employe',
        },
    });
    console.log('Default user created/updated:', user.email);
}

main()
    .catch((e) => {
        console.error('Seed error:', e);
        process.exit(1);
    })
    .finally(async () => {
        await prisma.$disconnect();
    });