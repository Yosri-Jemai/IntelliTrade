'use client';

import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import Navbar from '@/components/Navbar';

export default function WorkspacesPage() {
    const router = useRouter();
    const [workspaces, setWorkspaces] = useState([]);
    const [loading, setLoading] = useState(true);
    const [newName, setNewName] = useState('');
    const [newDesc, setNewDesc] = useState('');

    const fetchWorkspaces = async () => {
        const res = await fetch('/api/workspaces');
        const data = await res.json();
        setWorkspaces(data);
        setLoading(false);
    };

    useEffect(() => { fetchWorkspaces(); }, []);

    const createWorkspace = async () => {
        if (!newName.trim()) return;
        await fetch('/api/workspaces', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ name: newName, description: newDesc }),
        });
        setNewName('');
        setNewDesc('');
        fetchWorkspaces();
    };

    if (loading) return (
        <>
            <Navbar />
            <div className="min-h-screen bg-slate-50 flex items-center justify-center">
                <div className="text-slate-500">Chargement...</div>
            </div>
        </>
    );

    return (
        <>
            <Navbar />
            <div className="min-h-screen bg-slate-50 py-10 px-4 sm:px-6 lg:px-8">
                <div className="max-w-5xl mx-auto">
                    <div className="mb-8">
                        <h1 className="text-3xl font-bold text-slate-900">Workspaces</h1>
                        <p className="text-sm text-slate-500 mt-1">Créez et gérez vos espaces collaboratifs</p>
                    </div>

                    {/* Creation form */}
                    <div className="bg-white rounded-xl shadow-sm border border-slate-200 p-6 mb-8">
                        <h2 className="text-lg font-semibold text-slate-800 mb-4">Nouvel espace</h2>
                        <div className="flex flex-col sm:flex-row gap-3">
                            <input
                                type="text"
                                placeholder="Nom du workspace"
                                value={newName}
                                onChange={(e) => setNewName(e.target.value)}
                                className="flex-1 border border-slate-300 rounded-lg px-4 py-2.5 text-slate-800 placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500 transition"
                            />
                            <input
                                type="text"
                                placeholder="Description (facultative)"
                                value={newDesc}
                                onChange={(e) => setNewDesc(e.target.value)}
                                className="flex-1 border border-slate-300 rounded-lg px-4 py-2.5 text-slate-800 placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500 transition"
                            />
                            <button
                                onClick={createWorkspace}
                                className="bg-blue-600 hover:bg-blue-700 text-white font-medium px-6 py-2.5 rounded-lg transition shadow-sm hover:shadow-md focus:outline-none focus:ring-2 focus:ring-blue-500 focus:ring-offset-2 whitespace-nowrap"
                            >
                                Créer
                            </button>
                        </div>
                    </div>

                    {/* Workspace list */}
                    {workspaces.length === 0 ? (
                        <div className="text-center py-12 bg-white rounded-xl border border-slate-200">
                            <div className="text-4xl mb-3">📂</div>
                            <p className="text-slate-500">Aucun workspace pour le moment.</p>
                            <p className="text-sm text-slate-400">Créez votre premier espace ci-dessus.</p>
                        </div>
                    ) : (
                        <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
                            {workspaces.map((ws: any) => (
                                <div
                                    key={ws.id}
                                    onClick={() => router.push(`/workspaces/${ws.id}`)}
                                    className="bg-white rounded-xl shadow-sm border border-slate-200 hover:shadow-md hover:border-blue-200 transition-all duration-200 p-6 cursor-pointer group"
                                >
                                    <div className="flex justify-between items-start">
                                        <h3 className="text-lg font-semibold text-slate-900 group-hover:text-blue-600 transition">
                                            {ws.name}
                                        </h3>
                                        <span className="text-xs bg-blue-50 text-blue-600 font-medium px-2.5 py-1 rounded-full">
                                            {ws.members.length} membre{ws.members.length > 1 ? 's' : ''}
                                        </span>
                                    </div>
                                    {ws.description && (
                                        <p className="text-sm text-slate-600 mt-1 line-clamp-2">{ws.description}</p>
                                    )}
                                    <div className="mt-3 flex items-center gap-4 text-xs text-slate-400">
                                        <span>📄 {ws.reports.length} rapport{ws.reports.length > 1 ? 's' : ''}</span>
                                        <span>👥 {ws.members.length} membre{ws.members.length > 1 ? 's' : ''}</span>
                                    </div>
                                    <div className="mt-4 text-xs text-blue-600 font-medium flex items-center gap-1 opacity-0 group-hover:opacity-100 transition">
                                        Voir le workspace →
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