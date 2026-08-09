'use client';

import { useEffect, useState } from 'react';
import { useParams } from 'next/navigation';
import Navbar from '@/components/Navbar';
import Chatbot from '@/components/Chatbot';

// ----- Type definitions -----
interface WorkspaceMember {
    id: number;
    userId: number;
    user: { email: string };
    role: string;
}

interface WorkspaceReport {
    reportId: number;
    report: { question: string; filename: string };
}

interface WorkspaceInsight {
    id: number;
    type: string;
    content: string;
    createdAt: string;
}

interface Workspace {
    id: number;
    name: string;
    description: string;
    members: WorkspaceMember[];
    reports: WorkspaceReport[];
    insights: WorkspaceInsight[];
}

// ----------------------------------------------------------------------------
export default function WorkspaceDetail() {
    const { id } = useParams<{ id: string }>();
    const [workspace, setWorkspace] = useState<Workspace | null>(null);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState<string | null>(null);
    const [activeTab, setActiveTab] = useState<'reports' | 'chat' | 'insights'>('reports');
    const [newMemberEmail, setNewMemberEmail] = useState('');
    const [addingMember, setAddingMember] = useState(false);
    const [userRole, setUserRole] = useState<string | null>(null);

    // Helper to get current user ID
    const getCurrentUserId = async (): Promise<number> => {
        const res = await fetch('/api/auth/me');
        const data = await res.json();
        return data.id;
    };

    useEffect(() => {
        const fetchWorkspace = async () => {
            try {
                const res = await fetch(`/api/workspaces/${id}`);
                if (!res.ok) {
                    if (res.status === 404) throw new Error('Workspace not found');
                    if (res.status === 401) throw new Error('Unauthorized');
                    throw new Error('Failed to load workspace');
                }
                const data = await res.json();

                // Deduplicate reports by reportId to prevent duplicate keys
                const uniqueReports = data.reports.reduce((acc: WorkspaceReport[], current: WorkspaceReport) => {
                    const exists = acc.some((item) => item.reportId === current.reportId);
                    if (!exists) {
                        acc.push(current);
                    }
                    return acc;
                }, []);

                setWorkspace({
                    ...data,
                    reports: uniqueReports,
                });

                // Determine current user's role in this workspace
                const currentUserId = await getCurrentUserId();
                const member = data.members.find((m: WorkspaceMember) => m.userId === currentUserId);
                setUserRole(member?.role || null);
            } catch (err: unknown) {
                setError(err instanceof Error ? err.message : 'Unknown error');
            } finally {
                setLoading(false);
            }
        };
        if (id) fetchWorkspace();
    }, [id]);

    const addMember = async () => {
        if (!newMemberEmail.trim() || addingMember) return;
        setAddingMember(true);
        try {
            const res = await fetch(`/api/workspaces/${id}/members`, {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ email: newMemberEmail, role: 'viewer' }),
            });
            if (!res.ok) {
                const err = await res.json();
                alert('Erreur : ' + (err.error || 'Impossible d\'ajouter le membre.'));
                return;
            }
            setNewMemberEmail('');
            // Refresh workspace
            const refreshRes = await fetch(`/api/workspaces/${id}`);
            const data = await refreshRes.json();
            setWorkspace(data);
        } catch (err: unknown) {
            alert('Erreur réseau : ' + (err instanceof Error ? err.message : ''));
        } finally {
            setAddingMember(false);
        }
    };

    const isAdmin = userRole === 'admin';

    if (loading) return (
        <>
            <Navbar />
            <div className="min-h-screen bg-slate-100 p-8 text-slate-600">Chargement...</div>
        </>
    );

    if (error) return (
        <>
            <Navbar />
            <div className="min-h-screen bg-slate-100 p-8 text-red-600">Erreur : {error}</div>
        </>
    );

    if (!workspace) return (
        <>
            <Navbar />
            <div className="min-h-screen bg-slate-100 p-8 text-slate-600">Workspace introuvable</div>
        </>
    );

    return (
        <>
            <Navbar />
            <div className="min-h-screen bg-slate-100 p-8">
                <div className="max-w-4xl mx-auto bg-white rounded-xl shadow-md p-6">
                    <h1 className="text-2xl font-bold text-slate-900">{workspace.name}</h1>
                    <p className="text-sm text-slate-600 mb-4">{workspace.description}</p>

                    <div className="flex gap-4 mb-4 border-b">
                        <button
                            className={`pb-2 text-sm font-medium ${activeTab === 'reports' ? 'border-b-2 border-blue-600 text-blue-600' : 'text-slate-500'}`}
                            onClick={() => setActiveTab('reports')}
                        >
                            Rapports
                        </button>
                        <button
                            className={`pb-2 text-sm font-medium ${activeTab === 'chat' ? 'border-b-2 border-blue-600 text-blue-600' : 'text-slate-500'}`}
                            onClick={() => setActiveTab('chat')}
                        >
                            Chat
                        </button>
                        <button
                            className={`pb-2 text-sm font-medium ${activeTab === 'insights' ? 'border-b-2 border-blue-600 text-blue-600' : 'text-slate-500'}`}
                            onClick={() => setActiveTab('insights')}
                        >
                            Insights
                        </button>
                    </div>

                    {activeTab === 'reports' && (
                        <div>
                            <h2 className="font-medium mb-2 text-slate-700">Rapports dans ce workspace</h2>
                            {workspace.reports.length === 0 ? (
                                <p className="text-slate-500">Aucun rapport pour l&apos;instant.</p>
                            ) : (
                                <ul className="space-y-2">
                                    {workspace.reports.map((wr, index) => (
                                        // Use combined key to ensure uniqueness
                                        <li key={`${wr.reportId}-${index}`} className="bg-slate-50 p-3 rounded shadow-sm flex justify-between items-center">
                                            <span className="text-slate-800">{wr.report.question}</span>
                                            <div className="flex gap-2">
                                                <button
                                                    onClick={() => window.open(`/api/reports/${wr.reportId}`, '_blank')}
                                                    className="text-xs bg-blue-600 text-white px-3 py-1 rounded hover:bg-blue-700"
                                                >
                                                    Voir
                                                </button>
                                                <a
                                                    href={`/api/reports/${wr.reportId}`}
                                                    className="text-xs bg-slate-600 text-white px-3 py-1 rounded hover:bg-slate-700 no-underline"
                                                    download
                                                >
                                                    Télécharger
                                                </a>
                                            </div>
                                        </li>
                                    ))}
                                </ul>
                            )}

                            {/* Member management – show add form only for admins */}
                            <div className="mt-6 border-t pt-4">
                                <h3 className="font-medium mb-2 text-slate-700">Membres</h3>
                                {isAdmin && (
                                    <div className="flex gap-2 mb-2">
                                        <input
                                            type="email"
                                            placeholder="Email du membre"
                                            value={newMemberEmail}
                                            onChange={(e) => setNewMemberEmail(e.target.value)}
                                            className="border border-slate-300 p-2 rounded flex-1 text-slate-800"
                                        />
                                        <button
                                            onClick={addMember}
                                            disabled={addingMember}
                                            className="bg-blue-600 text-white px-4 py-2 rounded hover:bg-blue-700 disabled:opacity-50"
                                        >
                                            {addingMember ? 'Ajout...' : 'Ajouter'}
                                        </button>
                                    </div>
                                )}
                                <ul className="mt-2">
                                    {workspace.members.map((m) => (
                                        <li key={m.id} className="text-sm text-slate-600">
                                            {m.user.email} ({m.role})
                                        </li>
                                    ))}
                                </ul>
                            </div>
                        </div>
                    )}

                    {activeTab === 'chat' && (
                        <div className="h-[600px]">
                            <Chatbot workspaceId={parseInt(id)} fullscreen={true} />
                        </div>
                    )}

                    {activeTab === 'insights' && (
                        <div>
                            {workspace.insights.length === 0 ? (
                                <p className="text-slate-500">Aucun insight généré pour l&apos;instant.</p>
                            ) : (
                                <ul className="space-y-4">
                                    {workspace.insights.map((ins) => (
                                        <li key={ins.id} className="bg-slate-50 p-4 rounded shadow-sm">
                                            <p className="text-sm font-semibold text-blue-600">
                                                {ins.type === 'summary' && '📄 Résumé'}
                                                {ins.type === 'alert' && '🔔 Alerte'}
                                                {ins.type === 'correlation' && '📊 Corrélation'}
                                            </p>
                                            <p className="mt-1 text-slate-800">{ins.content}</p>
                                            <p className="text-xs text-slate-400 mt-1">
                                                {new Date(ins.createdAt).toLocaleString()}
                                            </p>
                                        </li>
                                    ))}
                                </ul>
                            )}
                        </div>
                    )}
                </div>
            </div>
        </>
    );
}