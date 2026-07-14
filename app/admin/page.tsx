'use client';

import { useEffect, useState } from 'react';
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, Legend, PieChart, Pie, Cell, ResponsiveContainer } from 'recharts';

export default function AdminDashboard() {
    const [stats, setStats] = useState<any>(null);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        const fetchStats = async () => {
            try {
                const res = await fetch('/api/admin/stats');
                const data = await res.json();
                setStats(data);
            } catch {
                // ignore
            } finally {
                setLoading(false);
            }
        };
        fetchStats();
    }, []);

    if (loading) return <div className="text-center py-10 text-slate-500">Chargement des statistiques...</div>;
    if (!stats) return <div className="text-center py-10 text-slate-500">Aucune donnée disponible.</div>;

    const COLORS = ['#3b82f6', '#8b5cf6', '#10b981'];

    // Ensure data arrays exist, even if empty
    const reportsByDay = stats.reportsByDay || [];
    const reportsByType = stats.reportsByType || [];

    return (
        <div>
            <h1 className="text-2xl font-bold text-slate-900 mb-6">📊 Tableau de bord</h1>

            {/* Stat cards with icons */}
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 mb-8">
                <div className="bg-white p-6 rounded-xl shadow-sm border border-slate-200 flex items-center gap-4">
                    <div className="text-3xl">👥</div>
                    <div>
                        <div className="text-sm text-slate-500">Utilisateurs</div>
                        <div className="text-2xl font-bold text-slate-900">{stats.totalUsers || 0}</div>
                    </div>
                </div>
                <div className="bg-white p-6 rounded-xl shadow-sm border border-slate-200 flex items-center gap-4">
                    <div className="text-3xl">📄</div>
                    <div>
                        <div className="text-sm text-slate-500">Rapports générés</div>
                        <div className="text-2xl font-bold text-slate-900">{stats.totalReports || 0}</div>
                    </div>
                </div>
                <div className="bg-white p-6 rounded-xl shadow-sm border border-slate-200 flex items-center gap-4">
                    <div className="text-3xl">✉️</div>
                    <div>
                        <div className="text-sm text-slate-500">Emails envoyés</div>
                        <div className="text-2xl font-bold text-slate-900">{stats.totalEmails || 0}</div>
                    </div>
                </div>
                <div className="bg-white p-6 rounded-xl shadow-sm border border-slate-200 flex items-center gap-4">
                    <div className="text-3xl">📈</div>
                    <div>
                        <div className="text-sm text-slate-500">Actifs (7j)</div>
                        <div className="text-2xl font-bold text-slate-900">{stats.activeUsers || 0}</div>
                    </div>
                </div>
            </div>

            {/* Charts */}
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
                {/* Reports per day */}
                <div className="bg-white p-6 rounded-xl shadow-sm border border-slate-200">
                    <h2 className="text-lg font-semibold text-slate-900 mb-4">📈 Rapports par jour (30 derniers jours)</h2>
                    {reportsByDay.length === 0 ? (
                        <p className="text-slate-500 text-sm">Aucun rapport généré ces 30 derniers jours.</p>
                    ) : (
                        <ResponsiveContainer width="100%" height={250}>
                            <BarChart data={reportsByDay}>
                                <CartesianGrid strokeDasharray="3 3" />
                                <XAxis dataKey="date" />
                                <YAxis />
                                <Tooltip />
                                <Bar dataKey="count" fill="#3b82f6" />
                            </BarChart>
                        </ResponsiveContainer>
                    )}
                </div>

                {/* Reports by type */}
                <div className="bg-white p-6 rounded-xl shadow-sm border border-slate-200">
                    <h2 className="text-lg font-semibold text-slate-900 mb-4">🧩 Répartition par type</h2>
                    {reportsByType.length === 0 ? (
                        <p className="text-slate-500 text-sm">Aucun rapport généré.</p>
                    ) : (
                        <ResponsiveContainer width="100%" height={250}>
                            <PieChart>
                                <Pie
                                    data={reportsByType}
                                    dataKey="count"
                                    nameKey="type"
                                    cx="50%"
                                    cy="50%"
                                    outerRadius={80}
                                    label
                                >
                                    {reportsByType.map((entry: any, index: number) => (
                                        <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                                    ))}
                                </Pie>
                                <Tooltip />
                                <Legend />
                            </PieChart>
                        </ResponsiveContainer>
                    )}
                </div>
            </div>
        </div>
    );
}