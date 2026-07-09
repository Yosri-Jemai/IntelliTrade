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

    useEffect(() => {
        const term = searchTerm.toLowerCase().trim();
        if (!term) setFiltered(reports);
        else setFiltered(reports.filter((r) => r.question.toLowerCase().includes(term)));
    }, [searchTerm, reports]);

    const handleView = (id: number) => window.open(`/api/reports/${id}`, '_blank');

    return (
        <>
            <Navbar />
            <div className="min-h-screen bg-slate-100 p-8">
                <div className="max-w-4xl mx-auto">
                    <h1 className="text-2xl font-bold text-slate-900 mb-6">📋 Rapports sauvegardés</h1>

                    <div className="mb-6">
                        <input
                            type="text"
                            placeholder="Rechercher par question / titre..."
                            value={searchTerm}
                            onChange={(e) => setSearchTerm(e.target.value)}
                            className="w-full p-3 border border-slate-300 rounded-xl text-slate-800 placeholder-slate-400 bg-white focus:ring-2 focus:ring-blue-500 focus:border-blue-500 outline-none"
                        />
                    </div>

                    {loading ? (
                        <p className="text-slate-500">Chargement...</p>
                    ) : filtered.length === 0 ? (
                        <p className="text-slate-500">
                            {searchTerm ? 'Aucun rapport correspondant.' : 'Aucun rapport sauvegardé.'}
                        </p>
                    ) : (
                        <div className="space-y-4">
                            {filtered.map((report) => (
                                <div key={report.id} className="bg-white p-5 rounded-xl shadow-md border-l-4 border-blue-500">
                                    <div className="flex flex-wrap justify-between items-start gap-2">
                                        <div className="flex-1 min-w-0">
                                            <p className="font-medium text-slate-800 truncate">{report.question}</p>
                                            <div className="flex gap-3 text-sm text-slate-500 mt-1">
                                                <span>{report.type}</span>
                                                <span>•</span>
                                                <span>{new Date(report.createdAt).toLocaleString()}</span>
                                            </div>
                                        </div>
                                        <div className="flex gap-2">
                                            <button
                                                onClick={() => handleView(report.id)}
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
        </>
    );
}