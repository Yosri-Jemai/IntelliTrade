'use client';

import { useEffect, useState } from 'react';

export default function AdminEmails() {
    const [emails, setEmails] = useState<any[]>([]);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        const fetchEmails = async () => {
            try {
                const res = await fetch('/api/admin/emails');
                const data = await res.json();
                setEmails(data);
            } catch {
                // ignore
            } finally {
                setLoading(false);
            }
        };
        fetchEmails();
    }, []);

    if (loading) return <div>Chargement...</div>;

    return (
        <div>
            <h1 className="text-2xl font-bold text-slate-900 mb-6">✉️ Historique des emails</h1>

            <div className="bg-white rounded-xl shadow-sm border border-slate-200 overflow-hidden">
                <table className="w-full">
                    <thead className="bg-slate-50 border-b border-slate-200">
                    <tr>
                        <th className="text-left p-3 text-sm font-medium text-slate-600">Envoyé par</th>
                        <th className="text-left p-3 text-sm font-medium text-slate-600">Destinataire</th>
                        <th className="text-left p-3 text-sm font-medium text-slate-600">Rapport (question)</th>
                        <th className="text-left p-3 text-sm font-medium text-slate-600">Type</th>
                        <th className="text-left p-3 text-sm font-medium text-slate-600">Date</th>
                    </tr>
                    </thead>
                    <tbody>
                    {emails.map((log) => (
                        <tr key={log.id} className="border-b border-slate-100 hover:bg-slate-50">
                            <td className="p-3 text-sm text-slate-800 font-medium">{log.user.email}</td>
                            <td className="p-3 text-sm text-slate-800 font-medium">{log.recipient}</td>
                            <td className="p-3 text-sm truncate max-w-xs">{log.report.question}</td>
                            <td className="p-3 text-sm capitalize">{log.report.type}</td>
                            <td className="p-3 text-sm text-slate-800 font-medium">{new Date(log.sentAt).toLocaleString()}</td>
                        </tr>
                    ))}
                    </tbody>
                </table>
            </div>
        </div>
    );
}