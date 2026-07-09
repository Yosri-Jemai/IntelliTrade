'use client';

import { useEffect, useState } from 'react';
import Navbar from '@/components/Navbar';

interface ReportItem {
    id: number;
    question: string;
    type: string;
    createdAt: string;
    filename: string;
}

export default function HistoryPage() {
    const [reports, setReports] = useState<ReportItem[]>([]);
    const [filtered, setFiltered] = useState<ReportItem[]>([]);
    const [loading, setLoading] = useState(true);
    const [searchTerm, setSearchTerm] = useState('');
    const [typeFilter, setTypeFilter] = useState<'all' | 'report' | 'chart'>('all');
    const [selectedReport, setSelectedReport] = useState<ReportItem | null>(null);

    useEffect(() => {
        const fetchReports = async () => {
            try {
                const res = await fetch('/api/reports/history');
                const data = await res.json();
                setReports(data);
                setFiltered(data);
            } catch {
                // ignore
            } finally {
                setLoading(false);
            }
        };
        fetchReports();
    }, []);

    // Apply filters whenever search, typeFilter, or reports change
    useEffect(() => {
        const term = searchTerm.toLowerCase().trim();
        let result = reports;

        if (typeFilter !== 'all') {
            result = result.filter((r) => r.type === typeFilter);
        }

        if (term) {
            result = result.filter((r) => r.question.toLowerCase().includes(term));
        }

        setFiltered(result);
    }, [searchTerm, typeFilter, reports]);

    const handleView = (report: ReportItem) => {
        setSelectedReport(report);
    };

    const closeModal = () => {
        setSelectedReport(null);
    };

    const handleEmail = () => {
        // Placeholder for email functionality
        alert('📧 Fonctionnalité d’envoi par email à venir');
    };

    return (
        <>
            <Navbar />
            <div className="min-h-screen bg-slate-100 p-8">
                <div className="max-w-4xl mx-auto">
                    <h1 className="text-2xl font-bold text-slate-900 mb-6">📋 Rapports sauvegardés</h1>

                    {/* Search + Filter bar */}
                    <div className="flex flex-wrap gap-4 mb-6">
                        <input
                            type="text"
                            placeholder="Rechercher par question / titre..."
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
                                Tous
                            </button>
                            <button
                                onClick={() => setTypeFilter('report')}
                                className={`px-4 py-2 text-sm font-medium border-l border-slate-300 transition ${
                                    typeFilter === 'report'
                                        ? 'bg-blue-600 text-white'
                                        : 'text-slate-600 hover:bg-slate-50'
                                }`}
                            >
                                📄 Rapports
                            </button>
                            <button
                                onClick={() => setTypeFilter('chart')}
                                className={`px-4 py-2 text-sm font-medium border-l border-slate-300 transition ${
                                    typeFilter === 'chart'
                                        ? 'bg-blue-600 text-white'
                                        : 'text-slate-600 hover:bg-slate-50'
                                }`}
                            >
                                📊 Graphiques
                            </button>
                        </div>
                    </div>

                    {loading ? (
                        <p className="text-slate-500">Chargement...</p>
                    ) : filtered.length === 0 ? (
                        <p className="text-slate-500">
                            {searchTerm || typeFilter !== 'all'
                                ? 'Aucun rapport ne correspond aux filtres.'
                                : 'Aucun rapport sauvegardé.'}
                        </p>
                    ) : (
                        <div className="space-y-4">
                            {filtered.map((report) => (
                                <div key={report.id} className="bg-white p-5 rounded-xl shadow-md border-l-4 border-blue-500">
                                    <div className="flex flex-wrap justify-between items-start gap-2">
                                        <div className="flex-1 min-w-0">
                                            <p className="font-medium text-slate-800 truncate">{report.question}</p>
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

            {/* Modal Overlay */}
            {selectedReport && (
                <div className="fixed inset-0 bg-black/60 backdrop-blur-sm z-50 flex items-center justify-center p-4">
                    <div className="bg-white rounded-2xl shadow-2xl w-full max-w-5xl max-h-[90vh] flex flex-col">
                        {/* Modal Header */}
                        <div className="flex items-center justify-between p-4 border-b border-slate-200 bg-slate-50 rounded-t-2xl">
                            <div className="flex items-center gap-3 min-w-0">
                <span className="text-sm font-semibold text-slate-700 whitespace-nowrap">
                  {selectedReport.type === 'report' ? '📄 Rapport' : '📊 Graphique'}
                </span>
                                <span className="text-sm text-slate-600 truncate max-w-md">
                  {selectedReport.question}
                </span>
                            </div>
                            <div className="flex items-center gap-3 flex-shrink-0">
                                {/* Improved Email button with gradient and icon */}
                                <button
                                    onClick={handleEmail}
                                    className="flex items-center gap-2 px-4 py-2 bg-gradient-to-r from-blue-500 to-blue-600 text-white rounded-lg text-sm font-medium hover:from-blue-600 hover:to-blue-700 transition shadow-sm hover:shadow-md"
                                >
                                    <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M3 8l7.89 5.26a2 2 0 002.22 0L21 8M5 19h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v10a2 2 0 002 2z" />
                                    </svg>
                                    Envoyer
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

                        {/* PDF Viewer */}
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
        </>
    );
}