'use client';

import { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import Navbar from '@/components/Navbar';
import Header from '@/components/Header';
import Tabs from '@/components/Tabs';
import ReportForm from '@/components/ReportForm';
import ChartForm from '@/components/ChartForm';
import ResultSection from '@/components/ResultSection';

export default function GeneratorPage() {
    const router = useRouter();

    // ----- Tab state -----
    const [activeTab, setActiveTab] = useState<'report' | 'chart'>('report');

    // ----- Report form state -----
    const [reportQuestion, setReportQuestion] = useState('');
    const [reportStatus, setReportStatus] = useState<{ message: string; type: 'loading' | 'error' | 'idle' }>({
        message: '',
        type: 'idle',
    });
    const [isReportLoading, setIsReportLoading] = useState(false);

    // ----- Chart form state -----
    const [chartQuestion, setChartQuestion] = useState('');
    const [chartStatus, setChartStatus] = useState<{ message: string; type: 'loading' | 'error' | 'idle' }>({
        message: '',
        type: 'idle',
    });
    const [isChartLoading, setIsChartLoading] = useState(false);

    // ----- Result storage -----
    const [reportResult, setReportResult] = useState<{ url: string; title: string } | null>(null);
    const [chartResult, setChartResult] = useState<{ url: string; title: string } | null>(null);

    const currentResult = activeTab === 'report' ? reportResult : chartResult;

    // ----- API endpoints -----
    const REPORT_URL = 'http://localhost:5678/webhook/get-report';
    const CHART_URL = 'http://localhost:5678/webhook/get-chart';

    // ----- Clean up URLs -----
    useEffect(() => {
        return () => {
            if (reportResult) URL.revokeObjectURL(reportResult.url);
            if (chartResult) URL.revokeObjectURL(chartResult.url);
        };
    }, [reportResult, chartResult]);

    // ----- Status helpers -----
    const setStatus = (
        type: 'report' | 'chart',
        message: string,
        statusType: 'loading' | 'error' | 'idle'
    ) => {
        if (type === 'report') {
            setReportStatus({ message, type: statusType });
        } else {
            setChartStatus({ message, type: statusType });
        }
    };

    const clearStatus = (type: 'report' | 'chart') => {
        if (type === 'report') {
            setReportStatus({ message: '', type: 'idle' });
        } else {
            setChartStatus({ message: '', type: 'idle' });
        }
    };

    // ----- Generate function -----
    const generate = async (type: 'report' | 'chart', url: string) => {
        const question = type === 'report' ? reportQuestion : chartQuestion;
        if (!question.trim()) {
            setStatus(type, 'Veuillez saisir une question.', 'error');
            return;
        }

        const setLoading = type === 'report' ? setIsReportLoading : setIsChartLoading;
        setLoading(true);
        setStatus(type, 'Envoi de la requête à n8n... (cela peut prendre 1 à 3 minutes)', 'loading');

        try {
            const res = await fetch(url, {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ question }),
            });

            if (!res.ok) throw new Error(`Erreur serveur ${res.status}`);
            const blob = await res.blob();
            if (blob.size < 100) throw new Error('Réponse trop petite – le workflow a peut‑être échoué');

            const objectUrl = URL.createObjectURL(blob);
            const title = type === 'report' ? 'Rapport texte' : 'Analyse graphique';

            if (type === 'report' && reportResult) URL.revokeObjectURL(reportResult.url);
            else if (type === 'chart' && chartResult) URL.revokeObjectURL(chartResult.url);

            if (type === 'report') setReportResult({ url: objectUrl, title });
            else setChartResult({ url: objectUrl, title });

            clearStatus(type);
        } catch (err) {
            const errorMsg = err instanceof Error ? err.message : 'Erreur inconnue';
            setStatus(type, `Erreur : ${errorMsg}. Vérifiez que n8n est en cours d’exécution.`, 'error');
        } finally {
            setLoading(false);
        }
    };

    const handleGenerateReport = () => generate('report', REPORT_URL);
    const handleGenerateChart = () => generate('chart', CHART_URL);

    const handleExampleClick = (type: 'report' | 'chart', text: string) => {
        if (type === 'report') setReportQuestion(text);
        else setChartQuestion(text);
    };

    const handleTabChange = (tab: 'report' | 'chart') => setActiveTab(tab);

    // ----- Render -----
    return (
        <>
            <Navbar />
            <div className="min-h-screen bg-slate-100 py-10 px-5">
                <div className="max-w-4xl mx-auto">
                    <Header />
                    <Tabs activeTab={activeTab} onTabChange={handleTabChange} />
                    <ReportForm
                        isActive={activeTab === 'report'}
                        question={reportQuestion}
                        onQuestionChange={setReportQuestion}
                        onExampleClick={(text) => handleExampleClick('report', text)}
                        onGenerate={handleGenerateReport}
                        isLoading={isReportLoading}
                        status={reportStatus}
                    />
                    <ChartForm
                        isActive={activeTab === 'chart'}
                        question={chartQuestion}
                        onQuestionChange={setChartQuestion}
                        onExampleClick={(text) => handleExampleClick('chart', text)}
                        onGenerate={handleGenerateChart}
                        isLoading={isChartLoading}
                        status={chartStatus}
                    />
                    <ResultSection
                        visible={currentResult !== null}
                        title={currentResult?.title || ''}
                        pdfUrl={currentResult?.url || ''}
                        question={activeTab === 'report' ? reportQuestion : chartQuestion}
                        type={activeTab}
                    />
                </div>
            </div>
        </>
    );
}