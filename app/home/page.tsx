'use client';

import Navbar from '@/components/Navbar';
import { useRouter } from 'next/navigation';
import { useTranslate } from '@/lib/hooks/useTranslate';
import { useLocale } from '@/lib/hooks/useLocale';

export default function HomePage() {
    const router = useRouter();
    const locale = useLocale();
    const skipTranslation = locale === 'fr';

    // Translate all static texts
    const { translated: title, loading: titleLoading } = useTranslate(
        'Plateforme d\'intelligence commerciale',
        { sourceLang: 'fr', skip: skipTranslation }
    );
    const { translated: subtitle, loading: subtitleLoading } = useTranslate(
        'Générez des rapports PDF professionnels et des analyses graphiques à partir des données commerciales, grâce à l\'IA.',
        { sourceLang: 'fr', skip: skipTranslation }
    );
    const { translated: textReports, loading: textReportsLoading } = useTranslate('Rapports textuels', { sourceLang: 'fr', skip: skipTranslation });
    const { translated: textReportsDesc, loading: textReportsDescLoading } = useTranslate(
        'Générez des rapports d\'analyse détaillés au format PDF. Posez vos questions et obtenez des insights professionnels à partir des données commerciales.',
        { sourceLang: 'fr', skip: skipTranslation }
    );
    const { translated: chartAnalysis, loading: chartAnalysisLoading } = useTranslate('Analyse graphique', { sourceLang: 'fr', skip: skipTranslation });
    const { translated: chartAnalysisDesc, loading: chartAnalysisDescLoading } = useTranslate(
        'Créez des visualisations interactives et des graphiques en PDF. Comparez les tendances et les profils par produit et période.',
        { sourceLang: 'fr', skip: skipTranslation }
    );
    const { translated: reportHistory, loading: reportHistoryLoading } = useTranslate('Historique des rapports', { sourceLang: 'fr', skip: skipTranslation });
    const { translated: reportHistoryDesc, loading: reportHistoryDescLoading } = useTranslate(
        'Sauvegardez, recherchez et gérez tous vos rapports générés. Accédez à vos analyses précédentes à tout moment.',
        { sourceLang: 'fr', skip: skipTranslation }
    );
    const { translated: quickActions, loading: quickActionsLoading } = useTranslate('Actions rapides', { sourceLang: 'fr', skip: skipTranslation });
    const { translated: generateReport, loading: generateReportLoading } = useTranslate('Générer un rapport', { sourceLang: 'fr', skip: skipTranslation });
    const { translated: viewHistory, loading: viewHistoryLoading } = useTranslate('Voir l\'historique', { sourceLang: 'fr', skip: skipTranslation });

    return (
        <div className="min-h-screen bg-gradient-to-br from-slate-50 to-slate-100">
            <Navbar />

            <div className="max-w-6xl mx-auto px-6 pt-8 pb-12">
                <div className="text-center mb-16">
                    <div className="inline-block px-4 py-1 bg-blue-100 text-blue-700 rounded-full text-sm font-medium mb-4">
                        🚀 Office du Commerce de la Tunisie
                    </div>
                    <h1 className="text-5xl font-bold text-slate-900 mb-4">
                        {titleLoading ? '...' : title}
                    </h1>
                    <p className="text-xl text-slate-600 max-w-3xl mx-auto">
                        {subtitleLoading ? '...' : subtitle}
                    </p>
                </div>

                <div className="grid md:grid-cols-3 gap-8 mb-16">
                    <div className="bg-white rounded-2xl shadow-sm hover:shadow-xl transition-all duration-300 p-8 border border-slate-100">
                        <div className="w-14 h-14 bg-blue-50 rounded-xl flex items-center justify-center text-2xl mb-5">📄</div>
                        <h3 className="text-xl font-semibold text-slate-900 mb-2">
                            {textReportsLoading ? '...' : textReports}
                        </h3>
                        <p className="text-slate-600 leading-relaxed">
                            {textReportsDescLoading ? '...' : textReportsDesc}
                        </p>
                    </div>

                    <div className="bg-white rounded-2xl shadow-sm hover:shadow-xl transition-all duration-300 p-8 border border-slate-100">
                        <div className="w-14 h-14 bg-purple-50 rounded-xl flex items-center justify-center text-2xl mb-5">📊</div>
                        <h3 className="text-xl font-semibold text-slate-900 mb-2">
                            {chartAnalysisLoading ? '...' : chartAnalysis}
                        </h3>
                        <p className="text-slate-600 leading-relaxed">
                            {chartAnalysisDescLoading ? '...' : chartAnalysisDesc}
                        </p>
                    </div>

                    <div className="bg-white rounded-2xl shadow-sm hover:shadow-xl transition-all duration-300 p-8 border border-slate-100">
                        <div className="w-14 h-14 bg-green-50 rounded-xl flex items-center justify-center text-2xl mb-5">💾</div>
                        <h3 className="text-xl font-semibold text-slate-900 mb-2">
                            {reportHistoryLoading ? '...' : reportHistory}
                        </h3>
                        <p className="text-slate-600 leading-relaxed">
                            {reportHistoryDescLoading ? '...' : reportHistoryDesc}
                        </p>
                    </div>
                </div>

                <div className="bg-white rounded-3xl shadow-lg p-10 border border-slate-100">
                    <h2 className="text-2xl font-bold text-slate-900 text-center mb-8">
                        {quickActionsLoading ? '...' : quickActions}
                    </h2>
                    <div className="grid sm:grid-cols-2 gap-4 max-w-2xl mx-auto">
                        <button
                            onClick={() => router.push('/generate')}
                            className="flex items-center justify-center gap-3 px-6 py-4 bg-blue-600 text-white rounded-xl hover:bg-blue-700 transition-all duration-200 font-medium shadow-sm hover:shadow-md"
                        >
                            <span>📄</span>
                            {generateReportLoading ? '...' : generateReport}
                        </button>
                        <button
                            onClick={() => router.push('/history')}
                            className="flex items-center justify-center gap-3 px-6 py-4 bg-slate-700 text-white rounded-xl hover:bg-slate-800 transition-all duration-200 font-medium shadow-sm hover:shadow-md"
                        >
                            <span>📋</span>
                            {viewHistoryLoading ? '...' : viewHistory}
                        </button>
                    </div>
                </div>
            </div>
        </div>
    );
}