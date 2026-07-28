'use client';

import { useEffect, useState, useMemo } from 'react';
import Navbar from '@/components/Navbar';
import { useTranslate } from '@/lib/hooks/useTranslate';
import { useLocale } from '@/lib/hooks/useLocale';

interface ReportItem {
    id: number;
    question: string;
    type: string;
    createdAt: string;
    filename: string;
}

// Child component that uses useTranslate safely
function ReportCard({ report }: { report: ReportItem }) {
    const locale = useLocale();
    const skipTranslation = locale === 'fr';

    const { translated: question, loading: questionLoading } = useTranslate(report.question, {
        sourceLang: 'fr',
        skip: skipTranslation,
    });
    const { translated: typeLabel, loading: typeLoading } = useTranslate(
        report.type === 'report' ? 'Rapport' : 'Graphique',
        { sourceLang: 'fr', skip: skipTranslation }
    );
    const { translated: viewLabel, loading: viewLoading } = useTranslate('Voir', {
        sourceLang: 'fr',
        skip: skipTranslation,
    });
    const { translated: downloadLabel, loading: downloadLoading } = useTranslate('Télécharger', {
        sourceLang: 'fr',
        skip: skipTranslation,
    });

    return (
        <div className="bg-white p-5 rounded-xl shadow-md border-l-4 border-blue-500">
            <div className="flex flex-wrap justify-between items-start gap-2">
                <div className="flex-1 min-w-0">
                    <p className="font-medium text-slate-800 truncate">
                        {questionLoading ? '...' : question}
                    </p>
                    <div className="flex gap-3 text-sm text-slate-500 mt-1">
                        <span className="capitalize">{typeLoading ? '...' : typeLabel}</span>
                        <span>•</span>
                        <span>{new Date(report.createdAt).toLocaleString()}</span>
                    </div>
                </div>
                <div className="flex gap-2">
                    <button
                        onClick={() => window.open(`/api/reports/${report.id}`, '_blank')}
                        className="py-1.5 px-4 bg-slate-800 text-white rounded-lg text-sm hover:bg-slate-900 transition"
                    >
                        {viewLoading ? '...' : viewLabel}
                    </button>
                    <a
                        href={`/api/reports/${report.id}`}
                        className="py-1.5 px-4 bg-blue-600 text-white rounded-lg text-sm hover:bg-blue-700 transition no-underline"
                        download
                    >
                        {downloadLoading ? '...' : downloadLabel}
                    </a>
                </div>
            </div>
        </div>
    );
}

export default function HistoryPage() {
    const locale = useLocale();
    const skipTranslation = locale === 'fr';

    const [reports, setReports] = useState<ReportItem[]>([]);
    const [loading, setLoading] = useState(true);
    const [searchTerm, setSearchTerm] = useState('');
    const [typeFilter, setTypeFilter] = useState<'all' | 'report' | 'chart'>('all');
    const [selectedReport, setSelectedReport] = useState<ReportItem | null>(null);

    // Email modal state
    const [showEmailModal, setShowEmailModal] = useState(false);
    const [recipientEmail, setRecipientEmail] = useState('');
    const [sendingEmail, setSendingEmail] = useState(false);
    const [emailError, setEmailError] = useState('');

    // Compute filtered reports using useMemo
    const filtered = useMemo(() => {
        const term = searchTerm.toLowerCase().trim();
        let result = reports;
        if (typeFilter !== 'all') {
            result = result.filter((r) => r.type === typeFilter);
        }
        if (term) {
            result = result.filter((r) => r.question.toLowerCase().includes(term));
        }
        return result;
    }, [searchTerm, typeFilter, reports]);

    // Translate static texts
    const { translated: title, loading: titleLoading } = useTranslate('Rapports sauvegardés', {
        sourceLang: 'fr',
        skip: skipTranslation,
    });
    const { translated: searchPlaceholder, loading: searchPlaceholderLoading } = useTranslate(
        'Rechercher par question / titre...',
        { sourceLang: 'fr', skip: skipTranslation }
    );
    const { translated: allLabel, loading: allLabelLoading } = useTranslate('Tous', { sourceLang: 'fr', skip: skipTranslation });
    const { translated: reportsLabel, loading: reportsLabelLoading } = useTranslate('Rapports', {
        sourceLang: 'fr',
        skip: skipTranslation,
    });
    const { translated: chartsLabel, loading: chartsLabelLoading } = useTranslate('Graphiques', {
        sourceLang: 'fr',
        skip: skipTranslation,
    });
    const { translated: noReports, loading: noReportsLoading } = useTranslate('Aucun rapport sauvegardé.', {
        sourceLang: 'fr',
        skip: skipTranslation,
    });
    const { translated: noFilteredReports, loading: noFilteredReportsLoading } = useTranslate(
        'Aucun rapport ne correspond aux filtres.',
        { sourceLang: 'fr', skip: skipTranslation }
    );
    const { translated: loadingText, loading: loadingTextLoading } = useTranslate('Chargement...', {
        sourceLang: 'fr',
        skip: skipTranslation,
    });
    const { translated: reportLabel, loading: reportLabelLoading } = useTranslate('Rapport', {
        sourceLang: 'fr',
        skip: skipTranslation,
    });
    const { translated: chartLabel, loading: chartLabelLoading } = useTranslate('Graphique', {
        sourceLang: 'fr',
        skip: skipTranslation,
    });
    const { translated: sendEmailLabel, loading: sendEmailLoading } = useTranslate('Envoyer par email', {
        sourceLang: 'fr',
        skip: skipTranslation,
    });
    const { translated: emailPlaceholder, loading: emailPlaceholderLoading } = useTranslate('exemple@domaine.tn', {
        sourceLang: 'fr',
        skip: skipTranslation,
    });
    const { translated: emailLabel, loading: emailLabelLoading } = useTranslate('Adresse email', {
        sourceLang: 'fr',
        skip: skipTranslation,
    });
    const { translated: cancelLabel, loading: cancelLabelLoading } = useTranslate('Annuler', {
        sourceLang: 'fr',
        skip: skipTranslation,
    });
    const { translated: sendLabel, loading: sendLabelLoading } = useTranslate('Envoyer', {
        sourceLang: 'fr',
        skip: skipTranslation,
    });
    const { translated: sendingLabel, loading: sendingLabelLoading } = useTranslate('Envoi...', {
        sourceLang: 'fr',
        skip: skipTranslation,
    });
    const { translated: emailRequired, loading: emailRequiredLoading } = useTranslate(
        'Veuillez saisir une adresse email.',
        { sourceLang: 'fr', skip: skipTranslation }
    );
    const { translated: emailInvalid, loading: emailInvalidLoading } = useTranslate(
        'Veuillez saisir une adresse email valide.',
        { sourceLang: 'fr', skip: skipTranslation }
    );
    const { translated: emailSuccess, loading: emailSuccessLoading } = useTranslate(
        'Email envoyé avec succès !',
        { sourceLang: 'fr', skip: skipTranslation }
    );
    const { translated: emailErrorNetwork, loading: emailErrorNetworkLoading } = useTranslate(
        'Erreur réseau. Veuillez réessayer.',
        { sourceLang: 'fr', skip: skipTranslation }
    );

    // Fetch reports on mount
    useEffect(() => {
        const fetchReports = async () => {
            try {
                const res = await fetch('/api/reports/history');
                const data = await res.json();
                setReports(data);
            } catch {
                // ignore
            } finally {
                setLoading(false);
            }
        };
        fetchReports();
    }, []);

    // --- Modal handlers ---
    const handleView = (report: ReportItem) => {
        setSelectedReport(report);
    };

    const closeModal = () => {
        setSelectedReport(null);
    };

    const openEmailModal = () => {
        setShowEmailModal(true);
        setRecipientEmail('');
        setEmailError('');
    };

    const closeEmailModal = () => {
        setShowEmailModal(false);
        setRecipientEmail('');
        setEmailError('');
    };

    const handleSendEmail = async () => {
        if (!recipientEmail.trim()) {
            setEmailError(emailRequiredLoading ? 'Veuillez saisir une adresse email.' : emailRequired);
            return;
        }

        const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
        if (!emailRegex.test(recipientEmail)) {
            setEmailError(emailInvalidLoading ? 'Veuillez saisir une adresse email valide.' : emailInvalid);
            return;
        }

        setSendingEmail(true);
        setEmailError('');

        try {
            const res = await fetch(`/api/reports/${selectedReport?.id}`);
            const blob = await res.blob();

            const formData = new FormData();
            formData.append('data', blob, selectedReport?.filename || 'report.pdf');
            formData.append('toEmail', recipientEmail);
            formData.append('filename', selectedReport?.filename || 'report.pdf');
            formData.append('question', selectedReport?.question || '');

            const n8nRes = await fetch('http://localhost:5678/webhook/send-mail', {
                method: 'POST',
                body: formData,
            });

            if (n8nRes.ok) {
                await fetch('/api/email/log', {
                    method: 'POST',
                    headers: { 'Content-Type': 'application/json' },
                    body: JSON.stringify({
                        reportId: selectedReport?.id,
                        recipient: recipientEmail,
                    }),
                });

                alert(emailSuccessLoading ? 'Email envoyé avec succès !' : emailSuccess);
                closeEmailModal();
            } else {
                const errorText = await n8nRes.text();
                setEmailError(`Erreur : ${errorText}`);
            }
        } catch {
            setEmailError(emailErrorNetworkLoading ? 'Erreur réseau. Veuillez réessayer.' : emailErrorNetwork);
        } finally {
            setSendingEmail(false);
        }
    };

    if (loading) {
        return (
            <>
                <Navbar />
                <p className="p-8 text-slate-500">{loadingTextLoading ? '...' : loadingText}</p>
            </>
        );
    }

    return (
        <>
            <Navbar />
            <div className="min-h-screen bg-slate-100 p-8">
                <div className="max-w-4xl mx-auto">
                    <h1 className="text-2xl font-bold text-slate-900 mb-6">
                        {titleLoading ? '...' : title}
                    </h1>

                    <div className="flex flex-wrap gap-4 mb-6">
                        <input
                            type="text"
                            placeholder={searchPlaceholderLoading ? 'Rechercher...' : searchPlaceholder}
                            value={searchTerm}
                            onChange={(e) => setSearchTerm(e.target.value)}
                            className="flex-1 min-w-[200px] p-3 border border-slate-300 rounded-xl text-slate-800 placeholder-slate-400 bg-white focus:ring-2 focus:ring-blue-500 focus:border-blue-500 outline-none"
                        />
                        <div className="flex bg-white border border-slate-300 rounded-xl overflow-hidden shadow-sm">
                            <button
                                onClick={() => setTypeFilter('all')}
                                className={`px-4 py-2 text-sm font-medium transition ${
                                    typeFilter === 'all'
                                        ? 'bg-blue-600 text-white'
                                        : 'text-slate-600 hover:bg-slate-50'
                                }`}
                            >
                                {allLabelLoading ? 'Tous' : allLabel}
                            </button>
                            <button
                                onClick={() => setTypeFilter('report')}
                                className={`px-4 py-2 text-sm font-medium border-l border-slate-300 transition ${
                                    typeFilter === 'report'
                                        ? 'bg-blue-600 text-white'
                                        : 'text-slate-600 hover:bg-slate-50'
                                }`}
                            >
                                📄 {reportsLabelLoading ? 'Rapports' : reportsLabel}
                            </button>
                            <button
                                onClick={() => setTypeFilter('chart')}
                                className={`px-4 py-2 text-sm font-medium border-l border-slate-300 transition ${
                                    typeFilter === 'chart'
                                        ? 'bg-blue-600 text-white'
                                        : 'text-slate-600 hover:bg-slate-50'
                                }`}
                            >
                                📊 {chartsLabelLoading ? 'Graphiques' : chartsLabel}
                            </button>
                        </div>
                    </div>

                    {filtered.length === 0 ? (
                        <p className="text-slate-500">
                            {searchTerm || typeFilter !== 'all'
                                ? (noFilteredReportsLoading ? 'Aucun rapport ne correspond aux filtres.' : noFilteredReports)
                                : (noReportsLoading ? 'Aucun rapport sauvegardé.' : noReports)}
                        </p>
                    ) : (
                        <div className="space-y-4">
                            {filtered.map((report) => (
                                <div key={report.id} className="bg-white p-5 rounded-xl shadow-md border-l-4 border-blue-500">
                                    <div className="flex flex-wrap justify-between items-start gap-2">
                                        <div className="flex-1 min-w-0">
                                            <p className="font-medium text-slate-800 truncate">
                                                {report.question}
                                            </p>
                                            <div className="flex gap-3 text-sm text-slate-500 mt-1">
                                                <span className="capitalize">{report.type}</span>
                                                <span>•</span>
                                                <span>{new Date(report.createdAt).toLocaleString()}</span>
                                            </div>
                                        </div>
                                        <div className="flex gap-2">
                                            <button
                                                onClick={() => handleView(report)}
                                                className="py-1.5 px-4 bg-slate-800 text-white rounded-lg text-sm hover:bg-slate-900 transition"
                                            >
                                                Voir
                                            </button>
                                            <a
                                                href={`/api/reports/${report.id}`}
                                                className="py-1.5 px-4 bg-blue-600 text-white rounded-lg text-sm hover:bg-blue-700 transition no-underline"
                                                download
                                            >
                                                Télécharger
                                            </a>
                                        </div>
                                    </div>
                                </div>
                            ))}
                        </div>
                    )}
                </div>
            </div>

            {/* PDF Viewer Modal */}
            {selectedReport && (
                <div className="fixed inset-0 bg-black/60 backdrop-blur-sm z-50 flex items-center justify-center p-4">
                    <div className="bg-white rounded-2xl shadow-2xl w-full max-w-5xl max-h-[90vh] flex flex-col">
                        <div className="flex items-center justify-between p-4 border-b border-slate-200 bg-slate-50 rounded-t-2xl">
                            <div className="flex items-center gap-3 min-w-0">
                                <span className="text-sm font-semibold text-slate-700 whitespace-nowrap">
                                    {selectedReport.type === 'report'
                                        ? (reportLabelLoading ? '📄 Rapport' : '📄 Rapport')
                                        : (chartLabelLoading ? '📊 Graphique' : '📊 Graphique')}
                                </span>
                                <span className="text-sm text-slate-600 truncate max-w-md">
                                    {selectedReport.question}
                                </span>
                            </div>
                            <div className="flex items-center gap-3 flex-shrink-0">
                                <button
                                    onClick={openEmailModal}
                                    className="flex items-center gap-2 px-4 py-2 bg-gradient-to-r from-blue-500 to-blue-600 text-white rounded-lg text-sm font-medium hover:from-blue-600 hover:to-blue-700 transition shadow-sm hover:shadow-md"
                                >
                                    <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M3 8l7.89 5.26a2 2 0 002.22 0L21 8M5 19h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v10a2 2 0 002 2z" />
                                    </svg>
                                    {sendEmailLoading ? 'Envoyer' : sendEmailLabel}
                                </button>
                                <button
                                    onClick={closeModal}
                                    className="p-2 hover:bg-slate-200 rounded-lg transition text-slate-500"
                                    aria-label="Fermer"
                                >
                                    <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                                    </svg>
                                </button>
                            </div>
                        </div>
                        <div className="flex-1 p-4 overflow-auto bg-slate-100">
                            <iframe
                                src={`/api/reports/${selectedReport.id}`}
                                className="w-full h-[calc(90vh-140px)] border-none rounded-lg shadow-inner"
                                title="Aperçu PDF"
                            />
                        </div>
                    </div>
                </div>
            )}

            {/* Email Input Modal */}
            {showEmailModal && (
                <div className="fixed inset-0 bg-black/50 backdrop-blur-sm z-[60] flex items-center justify-center p-4">
                    <div className="bg-white rounded-2xl shadow-2xl w-full max-w-md">
                        <div className="p-6">
                            <div className="flex items-center justify-between mb-4">
                                <h3 className="text-lg font-semibold text-slate-900">
                                    ✉️ {sendEmailLoading ? 'Envoyer par email' : sendEmailLabel}
                                </h3>
                                <button
                                    onClick={closeEmailModal}
                                    className="p-1 hover:bg-slate-100 rounded-lg transition text-slate-400"
                                >
                                    <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                                    </svg>
                                </button>
                            </div>

                            <p className="text-sm text-slate-500 mb-4">
                                Entrez l'adresse email du destinataire pour ce rapport.
                            </p>

                            <div className="mb-4">
                                <label className="block text-sm font-medium text-slate-700 mb-1">
                                    {emailLabelLoading ? 'Adresse email' : emailLabel}
                                </label>
                                <input
                                    type="email"
                                    value={recipientEmail}
                                    onChange={(e) => setRecipientEmail(e.target.value)}
                                    placeholder={emailPlaceholderLoading ? 'exemple@domaine.tn' : emailPlaceholder}
                                    className="w-full px-4 py-2.5 border border-slate-300 rounded-xl text-slate-800 placeholder-slate-400 bg-white focus:ring-2 focus:ring-blue-500 focus:border-blue-500 outline-none transition"
                                    autoFocus
                                />
                                {emailError && (
                                    <p className="text-sm text-red-600 mt-1">{emailError}</p>
                                )}
                            </div>

                            <div className="flex gap-3">
                                <button
                                    onClick={closeEmailModal}
                                    className="flex-1 py-2.5 border border-slate-300 text-slate-700 rounded-xl font-medium hover:bg-slate-50 transition"
                                >
                                    {cancelLabelLoading ? 'Annuler' : cancelLabel}
                                </button>
                                <button
                                    onClick={handleSendEmail}
                                    disabled={sendingEmail}
                                    className="flex-1 py-2.5 bg-blue-600 text-white rounded-xl font-medium hover:bg-blue-700 transition disabled:opacity-60 disabled:cursor-not-allowed shadow-sm"
                                >
                                    {sendingEmail
                                        ? (sendingLabelLoading ? 'Envoi...' : sendingLabel)
                                        : (sendLabelLoading ? 'Envoyer' : sendLabel)}
                                </button>
                            </div>
                        </div>
                    </div>
                </div>
            )}
        </>
    );
}