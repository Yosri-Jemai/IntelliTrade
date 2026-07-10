'use client';

import { useRouter, usePathname } from 'next/navigation';
import Image from 'next/image';
import { useEffect, useState } from 'react';

export default function Navbar() {
    const router = useRouter();
    const pathname = usePathname();
    const [isLoggedIn, setIsLoggedIn] = useState<boolean | null>(null);

    useEffect(() => {
        let isMounted = true;

        const checkAuth = async () => {
            try {
                const res = await fetch('/api/auth/check');
                const data = await res.json();
                if (isMounted) setIsLoggedIn(data.loggedIn);
            } catch {
                if (isMounted) setIsLoggedIn(false);
            }
        };

        checkAuth();
        return () => { isMounted = false; };
    }, []);

    const handleSignOut = async () => {
        await fetch('/api/auth/logout', { method: 'POST' });
        setIsLoggedIn(false);
        router.push('/login');
    };

    const handleLogin = () => {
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
                    <div className="flex items-center gap-2">
                        <Image
                            src="/oct-logo.png"
                            alt="OCT Logo"
                            width={40}
                            height={40}
                            style={{ width: 'auto', height: 'auto' }}
                            className="object-contain"
                        />
                        <span className="font-bold text-xl text-slate-900 tracking-tight">
              Trade Intel
            </span>
                    </div>
                    <div className="hidden sm:flex gap-2">
                        {navItems.map((item) => (
                            <button
                                key={item.path}
                                onClick={() => router.push(item.path)}
                                className={`
                  px-3 py-1.5 rounded-lg text-sm font-medium transition-all duration-200
                  ${pathname === item.path
                                    ? 'text-blue-600 bg-blue-50 underline underline-offset-4'
                                    : 'text-slate-600 hover:text-slate-900 hover:bg-slate-100'
                                }
                `}
                            >
                                {item.label}
                            </button>
                        ))}
                    </div>
                </div>
                <div>
                    {isLoggedIn === null ? (
                        <span className="text-sm text-slate-400">…</span>
                    ) : isLoggedIn ? (
                        <button
                            onClick={handleSignOut}
                            className="text-sm text-slate-500 hover:text-slate-700 hover:bg-slate-100 px-3 py-1.5 rounded-lg transition"
                        >
                            Déconnexion
                        </button>
                    ) : (
                        <button
                            onClick={handleLogin}
                            className="text-sm text-blue-600 hover:text-blue-800 hover:bg-blue-50 px-3 py-1.5 rounded-lg transition font-medium"
                        >
                            Se connecter
                        </button>
                    )}
                </div>
            </div>
        </nav>
    );
}