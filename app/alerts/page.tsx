'use client';

import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import Navbar from '@/components/Navbar';
import { useTranslate } from '@/lib/hooks/useTranslate';
import { useLocale } from '@/lib/hooks/useLocale';

interface Alert {
    id: number;
    commodity: string;
    flow: string;
    year: number;
    value: number;
    expected_value: number;
    deviation: number;
    explanation: string;
    is_read: boolean;
    detected_at: string;
}

// Child component that uses useTranslate safely
function AlertCard({ alert, isAdmin, onMarkAsRead }: { alert: Alert; isAdmin: boolean; onMarkAsRead: (id: number) => void }) {
    const locale = useLocale();
    const skipTranslation = locale === 'fr';

    const { translated: explanation, loading: explanationLoading } = useTranslate(alert.explanation, {
        sourceLang: 'fr',
        skip: skipTranslation,
    });
    const { translated: flowLabel, loading: flowLoading } = useTranslate(alert.flow, { sourceLang: 'en', skip: true });
    const { translated: markReadLabel, loading: markReadLoading } = useTranslate('Marquer comme lue', {
        sourceLang: 'fr',
        skip: skipTranslation,
    });
    const { translated: newLabel, loading: newLabelLoading } = useTranslate('Nouvelle', {
        sourceLang: 'fr',
        skip: skipTranslation,
    });

    return (
        <div
            className={`bg-white p-4 rounded-xl shadow-md border-l-4 ${
                alert.is_read ? 'border-slate-300' : 'border-blue-500'
            }`}
        >
            <div className="flex justify-between items-start">
                <div>
                    <p className="text-sm font-medium text-slate-700">
                        {flowLoading ? '...' : flowLabel} – {alert.commodity}
                    </p>
                    <p className="text-xs text-slate-400">
                        {new Date(alert.detected_at).toLocaleString()}
                    </p>
                    <p className="text-sm text-slate-800 mt-1">
                        {explanationLoading ? '...' : explanation}
                    </p>
                    <div className="flex gap-3 text-xs text-slate-500 mt-2">
                        <span>Année : {alert.year}</span>
                        <span>Valeur : {alert.value.toLocaleString()} USD</span>
                        <span>Écart : {alert.deviation > 0 ? '+' : ''}{alert.deviation.toLocaleString()} USD</span>
                    </div>
                </div>
                {!alert.is_read && isAdmin && (
                    <button
                        onClick={() => onMarkAsRead(alert.id)}
                        className="text-xs bg-blue-600 text-white px-3 py-1 rounded-lg hover:bg-blue-700 transition"
                    >
                        {markReadLoading ? '...' : markReadLabel}
                    </button>
                )}
                {!alert.is_read && !isAdmin && (
                    <span className="text-xs text-slate-400 italic">
                        {newLabelLoading ? '...' : newLabel}
                    </span>
                )}
            </div>
        </div>
    );
}

export default function AlertsPage() {
    const router = useRouter();
    const locale = useLocale();
    const skipTranslation = locale === 'fr';

    const [alerts, setAlerts] = useState<Alert[]>([]);
    const [loading, setLoading] = useState(true);
    const [userRole, setUserRole] = useState<string | null>(null);

    // Translate static texts
    const { translated: title, loading: titleLoading } = useTranslate('Alertes de tendance', {
        sourceLang: 'fr',
        skip: skipTranslation,
    });
    const { translated: newAlerts, loading: newAlertsLoading } = useTranslate('nouvelle(s) alerte(s) non lue(s)', {
        sourceLang: 'fr',
        skip: skipTranslation,
    });
    const { translated: noAlerts, loading: noAlertsLoading } = useTranslate('Aucune alerte pour le moment.', {
        sourceLang: 'fr',
        skip: skipTranslation,
    });
    const { translated: markAllRead, loading: markAllReadLoading } = useTranslate('Tout marquer comme lu', {
        sourceLang: 'fr',
        skip: skipTranslation,
    });
    const { translated: loadingText, loading: loadingTextLoading } = useTranslate('Chargement...', {
        sourceLang: 'fr',
        skip: skipTranslation,
    });

    // Check auth and role
    useEffect(() => {
        const checkAuth = async () => {
            try {
                const res = await fetch('/api/auth/me');
                if (!res.ok) throw new Error('Not authenticated');
                const data = await res.json();
                setUserRole(data.role);
                if (data.role !== 'admin' && data.role !== 'employee') {
                    router.push('/home');
                }
            } catch {
                router.push('/login');
            }
        };
        checkAuth();
    }, [router]);

    // Fetch alerts
    useEffect(() => {
        const fetchAlerts = async () => {
            try {
                const res = await fetch('/api/alerts');
                if (!res.ok) throw new Error('Failed to fetch');
                const data = await res.json();
                setAlerts(data);
            } catch {
                console.error('Error fetching alerts');
            } finally {
                setLoading(false);
            }
        };
        if (userRole) fetchAlerts();
    }, [userRole]);

    const markAsRead = async (ids: number[]) => {
        try {
            const res = await fetch('/api/alerts', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ ids }),
            });
            if (!res.ok) {
                const error = await res.json();
                alert(error.error || 'Vous n\'avez pas les droits pour marquer comme lu.');
                return;
            }
            const refreshRes = await fetch('/api/alerts');
            const data = await refreshRes.json();
            setAlerts(data);
        } catch (error) {
            console.error('Error marking as read:', error);
        }
    };

    if (loading || userRole === null) {
        return (
            <>
                <Navbar />
                <div className="p-8">{loadingTextLoading ? '...' : loadingText}</div>
            </>
        );
    }

    const unreadCount = alerts.filter((a) => !a.is_read).length;
    const isAdmin = userRole === 'admin';

    return (
        <>
            <Navbar />
            <div className="min-h-screen bg-slate-100 p-8">
                <div className="max-w-4xl mx-auto">
                    <h1 className="text-2xl font-bold text-slate-900 mb-4">
                        {titleLoading ? '...' : title}
                    </h1>
                    {unreadCount > 0 && (
                        <p className="text-sm text-blue-600 mb-4">
                            {unreadCount} {newAlertsLoading ? '...' : newAlerts}
                        </p>
                    )}
                    {alerts.length === 0 ? (
                        <p className="text-slate-500">{noAlertsLoading ? '...' : noAlerts}</p>
                    ) : (
                        <div className="space-y-4">
                            {alerts.map((alert) => (
                                <AlertCard
                                    key={alert.id}
                                    alert={alert}
                                    isAdmin={isAdmin}
                                    onMarkAsRead={(id) => markAsRead([id])}
                                />
                            ))}
                        </div>
                    )}
                    {alerts.some((a) => !a.is_read) && isAdmin && (
                        <button
                            onClick={() => markAsRead(alerts.filter((a) => !a.is_read).map((a) => a.id))}
                            className="mt-4 text-sm text-blue-600 hover:underline"
                        >
                            {markAllReadLoading ? '...' : markAllRead}
                        </button>
                    )}
                </div>
            </div>
        </>
    );
}