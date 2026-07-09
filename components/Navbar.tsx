'use client';

import { useRouter, usePathname } from 'next/navigation';
import Image from 'next/image';

export default function Navbar() {
    const router = useRouter();
    const pathname = usePathname();

    const handleSignOut = async () => {
        await fetch('/api/auth/logout', { method: 'POST' });
        router.push('/login');
    };

    const navItems = [
        { label: 'Accueil', path: '/home' },
        { label: 'Générer', path: '/generate' },
        { label: 'Historique', path: '/history' },
    ];

    return (
        <nav className="bg-white border-b border-slate-200 px-6 py-4 shadow-sm sticky top-0 z-50">
            <div className="max-w-6xl mx-auto flex items-center justify-between">
                <div className="flex items-center gap-8">
                    {/* Logo */}
                    <div className="flex items-center gap-2">
                        <Image
                            src="/oct-logo.png"
                            alt="OCT Logo"
                            width={40}
                            height={40}
                            className="object-contain"
                        />
                        <span className="font-bold text-xl text-slate-900 tracking-tight">
              Trade Intel
            </span>
                    </div>
                    <div className="hidden sm:flex gap-6">
                        {navItems.map((item) => (
                            <button
                                key={item.path}
                                onClick={() => router.push(item.path)}
                                className={`text-sm font-medium transition-colors ${
                                    pathname === item.path ? 'text-blue-600' : 'text-slate-600 hover:text-slate-900'
                                }`}
                            >
                                {item.label}
                            </button>
                        ))}
                    </div>
                </div>
                <button
                    onClick={handleSignOut}
                    className="text-sm text-slate-500 hover:text-slate-700 transition-colors"
                >
                    Déconnexion
                </button>
            </div>
        </nav>
    );
}