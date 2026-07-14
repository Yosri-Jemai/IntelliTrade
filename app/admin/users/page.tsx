'use client';

import { useEffect, useState } from 'react';

export default function AdminUsers() {
    const [users, setUsers] = useState<any[]>([]);
    const [loading, setLoading] = useState(true);
    const [newUser, setNewUser] = useState({ email: '', password: '', role: 'employee' });
    const [error, setError] = useState('');

    const fetchUsers = async () => {
        try {
            const res = await fetch('/api/admin/users');
            const data = await res.json();
            setUsers(data);
        } catch {
            // ignore
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        fetchUsers();
    }, []);

    const handleCreate = async (e: React.FormEvent) => {
        e.preventDefault();
        setError('');
        try {
            const res = await fetch('/api/admin/users', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify(newUser),
            });
            const data = await res.json();
            if (res.ok) {
                setNewUser({ email: '', password: '', role: 'employee' });
                fetchUsers();
            } else {
                setError(data.error || 'Erreur');
            }
        } catch {
            setError('Erreur réseau');
        }
    };

    const handleDelete = async (id: number) => {
        if (!confirm('Supprimer cet utilisateur ?')) return;
        await fetch('/api/admin/users', {
            method: 'DELETE',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ id }),
        });
        fetchUsers();
    };

    if (loading) return <div>Chargement...</div>;

    return (
        <div>
            <h1 className="text-2xl font-bold text-slate-900 mb-6">👥 Gestion des utilisateurs</h1>

            {/* Create form */}
            <div className="bg-white p-6 rounded-xl shadow-sm border border-slate-200 mb-8">
                <h2 className="text-lg text-slate-800 font-semibold mb-4">Créer un utilisateur</h2>
                <form onSubmit={handleCreate} className="flex flex-wrap gap-4 items-end">
                    <div>
                        <label className="block text-sm font-medium text-slate-700">Email</label>
                        <input
                            type="email"
                            value={newUser.email}
                            onChange={(e) => setNewUser({ ...newUser, email: e.target.value })}
                            className="p-2 border border-slate-300 rounded-lg w-64"
                            required
                        />
                    </div>
                    <div>
                        <label className="block text-sm font-medium text-slate-700">Mot de passe</label>
                        <input
                            type="password"
                            value={newUser.password}
                            onChange={(e) => setNewUser({ ...newUser, password: e.target.value })}
                            className="p-2 border border-slate-300 rounded-lg w-48"
                            required
                        />
                    </div>
                    <div>
                        <label className="block text-sm font-medium text-slate-700">Rôle</label>
                        <select
                            value={newUser.role}
                            onChange={(e) => setNewUser({ ...newUser, role: e.target.value })}
                            className="p-2 border text-slate-800 border-slate-300 rounded-lg"
                        >
                            <option value="employee">Employé</option>
                            <option value="admin">Admin</option>
                        </select>
                    </div>
                    <button type="submit" className="py-2 px-6 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition">
                        Créer
                    </button>
                </form>
                {error && <p className="text-red-600 text-sm mt-2">{error}</p>}
            </div>

            {/* User list */}
            <div className="bg-white rounded-xl shadow-sm border border-slate-200 overflow-hidden">
                <table className="w-full">
                    <thead className="bg-slate-50 border-b border-slate-200">
                    <tr>
                        <th className="text-left p-3 text-sm font-medium text-slate-600">ID</th>
                        <th className="text-left p-3 text-sm font-medium text-slate-600">Email</th>
                        <th className="text-left p-3 text-sm font-medium text-slate-600">Rôle</th>
                        <th className="text-left p-3 text-sm font-medium text-slate-600">Rapports</th>
                        <th className="text-left p-3 text-sm font-medium text-slate-600">Créé le</th>
                        <th className="text-left p-3 text-sm font-medium text-slate-600">Actions</th>
                    </tr>
                    </thead>
                    <tbody>
                    {users.map((user) => (
                        <tr key={user.id} className="border-b border-slate-100 hover:bg-slate-50">
                            <td className="p-3 text-sm text-slate-800 font-medium">{user.id}</td>
                            <td className="p-3 text-sm text-slate-800 font-medium">{user.email}</td>
                            <td className="p-3 text-sm text-slate-800 font-medium capitalize">{user.role}</td>
                            <td className="p-3 text-sm text-slate-800 font-medium">{user._count.reports}</td>
                            <td className="p-3 text-sm text-slate-800 font-medium">{new Date(user.createdAt).toLocaleDateString()}</td>
                            <td className="p-3 text-sm text-slate-800 font-medium">
                                <button
                                    onClick={() => handleDelete(user.id)}
                                    className="flex items-center gap-1 px-3 py-1.5 text-sm text-red-600 hover:text-red-800 hover:bg-red-50 rounded-lg transition"
                                >
                                    <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" />
                                    </svg>
                                    Supprimer
                                </button>
                            </td>
                        </tr>
                    ))}
                    </tbody>
                </table>
            </div>
        </div>
    );
}