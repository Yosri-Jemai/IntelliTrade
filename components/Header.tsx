'use client';

import { useTranslate } from '@/lib/hooks/useTranslate';
import { useLocale } from '@/lib/hooks/useLocale';

export default function Header() {
    const locale = useLocale();
    const skipTranslation = locale === 'fr';

    const { translated: title, loading: titleLoading } = useTranslate('Générer un rapport', {
        sourceLang: 'fr',
        skip: skipTranslation,
    });
    const { translated: subtitle, loading: subtitleLoading } = useTranslate(
        'Posez une question et recevez une analyse professionnelle en PDF',
        { sourceLang: 'fr', skip: skipTranslation }
    );

    return (
        <div className="text-center mb-8">
            <h1 className="text-3xl font-bold text-slate-900">{titleLoading ? '...' : title}</h1>
            <p className="text-sm text-slate-500">{subtitleLoading ? '...' : subtitle}</p>
        </div>
    );
}