'use client';

import { useEffect, useState } from 'react';
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, Legend, PieChart, Pie, Cell, ResponsiveContainer } from 'recharts';
import { useTranslate } from '@/lib/hooks/useTranslate';
import { useLocale } from '@/lib/hooks/useLocale';

// Define the stats data structure
interface StatsData {
    totalUsers: number;
    totalReports: number;
    totalEmails: number;
    activeUsers: number;
    reportsByDay: { date: string; count: number }[];
    reportsByType: { type: string; count: number }[];
}

export default function AdminDashboard() {
    const locale = useLocale();
    const skipTranslation = locale === 'fr';

    const [stats, setStats] = useState<StatsData | null>(null);
    const [loading, setLoading] = useState(true);

    // Translate static texts
    const { translated: title, loading: titleLoading } = useTranslate('Tableau de bord', { sourceLang: 'fr', skip: skipTranslation });
    const { translated: usersLabel, loading: usersLoading } = useTranslate('Utilisateurs', { sourceLang: 'fr', skip: skipTranslation });
    const { translated: reportsLabel, loading: reportsLoading } = useTranslate('Rapports générés', { sourceLang: 'fr', skip: skipTranslation });
    const { translated: emailsLabel, loading: emailsLoading } = useTranslate('Emails envoyés', { sourceLang: 'fr', skip: skipTranslation });
    const { translated: activeLabel, loading: activeLoading } = useTranslate('Actifs (7j)', { sourceLang: 'fr', skip: skipTranslation });
    const { translated: reportsPerDay, loading: reportsPerDayLoading } = useTranslate('Rapports par jour (30 derniers jours)', { sourceLang: 'fr', skip: skipTranslation });
    const { translated: noReports, loading: noReportsLoading } = useTranslate('Aucun rapport généré ces 30 derniers jours.', { sourceLang: 'fr', skip: skipTranslation });
    const { translated: reportsByTypeLabel, loading: reportsByTypeLoading } = useTranslate('Répartition par type', { sourceLang: 'fr', skip: skipTranslation });
    const { translated: noReportsType, loading: noReportsTypeLoading } = useTranslate('Aucun rapport généré.', { sourceLang: 'fr', skip: skipTranslation });
    const { translated: loadingText, loading: loadingTextLoading } = useTranslate('Chargement des statistiques...', { sourceLang: 'fr', skip: skipTranslation });
    const { translated: noData, loading: noDataLoading } = useTranslate('Aucune donnée disponible.', { sourceLang: 'fr', skip: skipTranslation });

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

    if (loading) return <div className="text-center py-10 text-slate-500">{loadingTextLoading ? '...' : loadingText}</div>;
    if (!stats) return <div className="text-center py-10 text-slate-500">{noDataLoading ? '...' : noData}</div>;

    const COLORS = ['#3b82f6', '#8b5cf6', '#10b981'];
    const reportsByDay = stats.reportsByDay || [];
    const reportsByType = stats.reportsByType || [];

    return (
        <div>
            <h1 className="text-2xl font-bold text-slate-900 mb-6">{titleLoading ? '...' : title}</h1>

            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 mb-8">
                <div className="bg-white p-6 rounded-xl shadow-sm border border-slate-200 flex items-center gap-4">
                    <div className="text-3xl">👥</div>
                    <div>
                        <div className="text-sm text-slate-500">{usersLoading ? '...' : usersLabel}</div>
                        <div className="text-2xl font-bold text-slate-900">{stats.totalUsers || 0}</div>
                    </div>
                </div>
                <div className="bg-white p-6 rounded-xl shadow-sm border border-slate-200 flex items-center gap-4">
                    <div className="text-3xl">📄</div>
                    <div>
                        <div className="text-sm text-slate-500">{reportsLoading ? '...' : reportsLabel}</div>
                        <div className="text-2xl font-bold text-slate-900">{stats.totalReports || 0}</div>
                    </div>
                </div>
                <div className="bg-white p-6 rounded-xl shadow-sm border border-slate-200 flex items-center gap-4">
                    <div className="text-3xl">✉️</div>
                    <div>
                        <div className="text-sm text-slate-500">{emailsLoading ? '...' : emailsLabel}</div>
                        <div className="text-2xl font-bold text-slate-900">{stats.totalEmails || 0}</div>
                    </div>
                </div>
                <div className="bg-white p-6 rounded-xl shadow-sm border border-slate-200 flex items-center gap-4">
                    <div className="text-3xl">📈</div>
                    <div>
                        <div className="text-sm text-slate-500">{activeLoading ? '...' : activeLabel}</div>
                        <div className="text-2xl font-bold text-slate-900">{stats.activeUsers || 0}</div>
                    </div>
                </div>
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
                <div className="bg-white p-6 rounded-xl shadow-sm border border-slate-200">
                    <h2 className="text-lg font-semibold text-slate-900 mb-4">{reportsPerDayLoading ? '...' : reportsPerDay}</h2>
                    {reportsByDay.length === 0 ? (
                        <p className="text-slate-500 text-sm">{noReportsLoading ? '...' : noReports}</p>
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

                <div className="bg-white p-6 rounded-xl shadow-sm border border-slate-200">
                    <h2 className="text-lg font-semibold text-slate-900 mb-4">{reportsByTypeLoading ? '...' : reportsByTypeLabel}</h2>
                    {reportsByType.length === 0 ? (
                        <p className="text-slate-500 text-sm">{noReportsTypeLoading ? '...' : noReportsType}</p>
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
                                    {reportsByType.map((entry) => (
                                        <Cell key={`cell-${entry.type}`} fill={COLORS[reportsByType.indexOf(entry) % COLORS.length]} />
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