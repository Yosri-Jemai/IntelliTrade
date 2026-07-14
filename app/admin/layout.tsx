'use client';

import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import Link from 'next/link';

export default function AdminLayout({ children }: { children: React.ReactNode }) {
    const router = useRouter();
    const [loading, setLoading] = useState(true);
    const [isAdmin, setIsAdmin] = useState(false);

    useEffect(() => {
        const checkAdmin = async () => {
            try {
                const res = await fetch('/api/auth/me');
                const data = await res.json();
                if (data.role === 'admin') {
                    setIsAdmin(true);
                } else {
                    router.push('/home');
                }
            } catch {
                router.push('/login');
            } finally {
                setLoading(false);
            }
        };
        checkAdmin();
    }, [router]);

    const handleLogout = async () => {
        await fetch('/api/auth/logout', { method: 'POST' });
        router.push('/login');
    };

    if (loading) return <div className="p-8 text-slate-500">Chargement...</div>;
    if (!isAdmin) return null;

    return (
        <div className="min-h-screen bg-slate-100 flex">
            {/* Sidebar */}
            <aside className="w-64 bg-white border-r border-slate-200 shadow-sm min-h-screen p-4 flex flex-col">
                <div className="text-xl font-bold text-slate-900 mb-8">📊 Admin</div>
                <nav className="flex-1 space-y-1">
                    <Link href="/admin" className="block px-4 py-2.5 rounded-lg text-slate-700 hover:bg-slate-100 hover:text-slate-900 transition font-medium">📈 Tableau de bord</Link>
                    <Link href="/admin/users" className="block px-4 py-2.5 rounded-lg text-slate-700 hover:bg-slate-100 hover:text-slate-900 transition font-medium">👥 Utilisateurs</Link>
                    <Link href="/admin/reports" className="block px-4 py-2.5 rounded-lg text-slate-700 hover:bg-slate-100 hover:text-slate-900 transition font-medium">📄 Rapports</Link>
                    <Link href="/admin/emails" className="block px-4 py-2.5 rounded-lg text-slate-700 hover:bg-slate-100 hover:text-slate-900 transition font-medium">✉️ Emails</Link>
                </nav>
                {/* Improved logout button */}
                <button
                    onClick={handleLogout}
                    className="mt-auto flex items-center gap-2 px-4 py-3 bg-red-50 text-red-600 hover:bg-red-100 hover:text-red-700 rounded-xl transition font-medium border border-red-200 hover:border-red-300"
                >
                    <span className="text-lg">🚪</span>
                    Déconnexion
                </button>
            </aside>

            {/* Main content */}
            <main className="flex-1 p-8 overflow-y-auto">
                {children}
            </main>
        </div>
    );
}