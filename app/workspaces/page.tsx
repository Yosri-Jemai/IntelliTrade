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
            <div className="min-h-screen bg-slate-100 p-8">Chargement...</div>
        </>
    );

    return (
        <>
            <Navbar />
            <div className="min-h-screen bg-slate-100 p-8">
                <div className="max-w-4xl mx-auto">
                    <h1 className="text-2xl font-bold mb-4 text-slate-900">Workspaces</h1>
                    <div className="mb-6 flex gap-2">
                        <input
                            type="text"
                            placeholder="Nom du workspace"
                            value={newName}
                            onChange={(e) => setNewName(e.target.value)}
                            className="border p-2 rounded flex-1 text-slate-800"
                        />
                        <input
                            type="text"
                            placeholder="Description"
                            value={newDesc}
                            onChange={(e) => setNewDesc(e.target.value)}
                            className="border p-2 rounded flex-1 text-slate-800"
                        />
                        <button onClick={createWorkspace} className="bg-blue-600 text-white px-4 py-2 rounded hover:bg-blue-700">
                            Créer
                        </button>
                    </div>
                    <div className="grid gap-4">
                        {workspaces.map((ws: any) => (
                            <div
                                key={ws.id}
                                className="bg-white p-4 rounded shadow cursor-pointer hover:shadow-lg"
                                onClick={() => router.push(`/workspaces/${ws.id}`)}
                            >
                                <h2 className="text-xl font-semibold text-slate-900">{ws.name}</h2>
                                <p className="text-sm text-slate-600">{ws.description}</p>
                                <p className="text-xs text-slate-400 mt-2">
                                    {ws.members.length} membres • {ws.reports.length} rapports
                                </p>
                            </div>
                        ))}
                    </div>
                </div>
            </div>
        </>
    );
}