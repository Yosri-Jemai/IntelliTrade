'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';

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
        if (!term) {
            setFiltered(reports);
        } else {
            setFiltered(
                reports.filter((r) =>
                    r.question.toLowerCase().includes(term)
                )
            );
        }
    }, [searchTerm, reports]);

    const handleView = (id: number) => {
        // Open PDF in a new tab using the download endpoint
        window.open(`/api/reports/${id}`, '_blank');
    };

    return (
        <div className="min-h-screen bg-[#f4f6f9] p-8">
            <div className="max-w-4xl mx-auto">
                <div className="flex flex-wrap justify-between items-center gap-3 mb-6">
                    <h1 className="text-2xl font-bold text-[#1a2b4c]">📋 Saved Reports</h1>
                    <Link href="/" className="text-[#3b82f6] hover:underline">
                        ← Back to Generator
                    </Link>
                </div>

                {/* Search bar */}
                <div className="mb-6">
                    <input
                        type="text"
                        placeholder="Search by question/title..."
                        value={searchTerm}
                        onChange={(e) => setSearchTerm(e.target.value)}
                        className="w-full p-3 border border-[#e8ecf0] rounded-lg focus:border-[#3b82f6] outline-none"
                    />
                </div>

                {loading ? (
                    <p>Loading...</p>
                ) : filtered.length === 0 ? (
                    <p className="text-[#7f8c8d]">
                        {searchTerm ? 'No matching reports.' : 'No saved reports yet. Generate and save one!'}
                    </p>
                ) : (
                    <div className="space-y-4">
                        {filtered.map((report) => (
                            <div
                                key={report.id}
                                className="bg-white p-4 rounded-lg shadow-sm border-l-4 border-[#3b82f6]"
                            >
                                <div className="flex flex-wrap justify-between items-start gap-2">
                                    <div className="flex-1 min-w-0">
                                        <p className="font-medium text-[#1a2b4c] truncate">
                                            {report.question}
                                        </p>
                                        <div className="flex gap-3 text-sm text-[#7f8c8d] mt-1">
                                            <span>{report.type}</span>
                                            <span>•</span>
                                            <span>{new Date(report.createdAt).toLocaleString()}</span>
                                        </div>
                                    </div>
                                    <div className="flex gap-2">
                                        <button
                                            onClick={() => handleView(report.id)}
                                            className="py-1 px-3 bg-[#1a2b4c] text-white rounded-lg text-sm hover:bg-[#2c4a7c]"
                                        >
                                            View
                                        </button>
                                        <a
                                            href={`/api/reports/${report.id}`}
                                            className="py-1 px-3 bg-[#3b82f6] text-white rounded-lg text-sm hover:bg-[#2563eb] no-underline"
                                        >
                                            Download
                                        </a>
                                    </div>
                                </div>
                            </div>
                        ))}
                    </div>
                )}
            </div>
        </div>
    );
}