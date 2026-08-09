import { defineConfig } from 'prisma/config';
import dotenv from 'dotenv';

dotenv.config();

export default defineConfig({
    datasource: {
        url: process.env.DATABASE_URL!,
    },
    experimental: {
        externalTables: true,
    },
    tables: {
        external: [
            'public.commodity_trade_statistics', // ← schema.table
            'public.n8n_chat_histories',
            'public.alerts',// ← schema.table
        ],
    },
    migrations: {
        seed: 'tsx prisma/seed.ts',
    },
});