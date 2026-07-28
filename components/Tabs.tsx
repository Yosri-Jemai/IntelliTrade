'use client';

import { useTranslate } from '@/lib/hooks/useTranslate';
import { useLocale } from '@/lib/hooks/useLocale';

interface TabsProps {
    activeTab: 'report' | 'chart';
    onTabChange: (tab: 'report' | 'chart') => void;
}

export default function Tabs({ activeTab, onTabChange }: TabsProps) {
    const locale = useLocale();
    const skipTranslation = locale === 'fr';

    const { translated: reportLabel, loading: reportLoading } = useTranslate('Rapport texte', {
        sourceLang: 'fr',
        skip: skipTranslation,
    });
    const { translated: chartLabel, loading: chartLoading } = useTranslate('Analyse graphique', {
        sourceLang: 'fr',
        skip: skipTranslation,
    });

    return (
        <div className="flex bg-slate-100 rounded-xl p-1 mb-6 w-full max-w-2xl mx-auto">
            <button
                className={`flex-1 py-2.5 px-5 rounded-lg text-sm font-medium transition-all ${
                    activeTab === 'report'
                        ? 'bg-white text-slate-900 shadow-sm'
                        : 'text-slate-600 hover:bg-white/50 hover:text-slate-900'
                }`}
                onClick={() => onTabChange('report')}
            >
                📄 {reportLoading ? '...' : reportLabel}
            </button>
            <button
                className={`flex-1 py-2.5 px-5 rounded-lg text-sm font-medium transition-all ${
                    activeTab === 'chart'
                        ? 'bg-white text-slate-900 shadow-sm'
                        : 'text-slate-600 hover:bg-white/50 hover:text-slate-900'
                }`}
                onClick={() => onTabChange('chart')}
            >
                📊 {chartLoading ? '...' : chartLabel}
            </button>
        </div>
    );
}