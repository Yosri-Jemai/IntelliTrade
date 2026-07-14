'use client';

import { useEffect, useState } from 'react';

export default function AdminReports() {
    const [reports, setReports] = useState<any[]>([]);
    const [filteredReports, setFilteredReports] = useState<any[]>([]);
    const [loading, setLoading] = useState(true);
    const [searchTerm, setSearchTerm] = useState('');

    useEffect(() => {
        const fetchReports = async () => {
            try {
                const res = await fetch('/api/admin/reports');
                const data = await res.json();
                setReports(data);
                setFilteredReports(data);
            } catch {
                // ignore
            } finally {
                setLoading(false);
            }
        };
        fetchReports();
    }, []);

    // Filter reports whenever search term changes
    useEffect(() => {
        const term = searchTerm.toLowerCase().trim();
        if (!term) {
            setFilteredReports(reports);
            return;
        }
        const filtered = reports.filter((report) => {
            const email = report.user?.email?.toLowerCase() || '';
            const question = report.question?.toLowerCase() || '';
            const type = report.type?.toLowerCase() || '';
            const date = new Date(report.createdAt).toLocaleString().toLowerCase();
            return (
                email.includes(term) ||
                question.includes(term) ||
                type.includes(term) ||
                date.includes(term)
            );
        });
        setFilteredReports(filtered);
    }, [searchTerm, reports]);

    if (loading) return <div className="p-8 text-slate-500">Chargement...</div>;

    return (
        <div>
            {/* Title */}
            <h1 className="text-2xl font-bold text-slate-900 mb-4">📄 Tous les rapports</h1>

            {/* Search bar (under the title) */}
            <div className="mb-6 max-w-md">
                <div className="relative">
                    <input
                        type="text"
                        placeholder="Rechercher par email, question, type ou date..."
                        value={searchTerm}
                        onChange={(e) => setSearchTerm(e.target.value)}
                        className="w-full px-1 py-2.5 pl-10 border border-slate-300 rounded-lg text-sm text-slate-800 placeholder-slate-400 bg-white focus:ring-2 focus:ring-blue-500 focus:border-blue-500 outline-none transition"
                    />

                </div>
                <p className="text-xs text-slate-400 mt-1">
                    {searchTerm ? `${filteredReports.length} résultat(s) trouvé(s)` : 'Filtrez les rapports par n’importe quel champ'}
                </p>
            </div>

            {/* Table */}
            <div className="bg-white rounded-xl shadow-sm border border-slate-200 overflow-hidden">
                <div className="overflow-x-auto">
                    <table className="w-full">
                        <thead className="bg-slate-50 border-b border-slate-200">
                        <tr>
                            <th className="text-left p-3 text-sm font-medium text-slate-600">ID</th>
                            <th className="text-left p-3 text-sm font-medium text-slate-600">Utilisateur</th>
                            <th className="text-left p-3 text-sm font-medium text-slate-600">Question</th>
                            <th className="text-left p-3 text-sm font-medium text-slate-600">Type</th>
                            <th className="text-left p-3 text-sm font-medium text-slate-600">Date</th>
                            <th className="text-left p-3 text-sm font-medium text-slate-600">Actions</th>
                        </tr>
                        </thead>
                        <tbody>
                        {filteredReports.length === 0 ? (
                            <tr>
                                <td colSpan={6} className="p-6 text-center text-slate-500">
                                    {searchTerm ? 'Aucun rapport ne correspond à votre recherche.' : 'Aucun rapport trouvé.'}
                                </td>
                            </tr>
                        ) : (
                            filteredReports.map((report) => (
                                <tr key={report.id} className="border-b border-slate-100 hover:bg-slate-50">
                                    <td className="p-3 text-sm text-slate-800 font-medium">{report.id}</td>
                                    <td className="p-3 text-sm text-slate-800">{report.user?.email || 'Inconnu'}</td>
                                    <td className="p-3 text-sm text-slate-800 truncate max-w-xs">{report.question}</td>
                                    <td className="p-3 text-sm text-slate-800 capitalize">{report.type}</td>
                                    <td className="p-3 text-sm text-slate-800">{new Date(report.createdAt).toLocaleString()}</td>
                                    <td className="p-3 text-sm">
                                        <div className="flex items-center gap-2">
                                            <button
                                                onClick={() => window.open(`/api/reports/${report.id}`, '_blank')}
                                                className="px-3 py-1.5 bg-slate-700 text-white rounded-lg text-xs hover:bg-slate-800 transition"
                                            >
                                                Voir
                                            </button>
                                            <a
                                                href={`/api/reports/${report.id}`}
                                                className="px-3 py-1.5 bg-blue-600 text-white rounded-lg text-xs hover:bg-blue-700 transition no-underline"
                                                download
                                            >
                                                Télécharger
                                            </a>
                                        </div>
                                    </td>
                                </tr>
                            ))
                        )}
                        </tbody>
                    </table>
                </div>
            </div>
        </div>
    );
}