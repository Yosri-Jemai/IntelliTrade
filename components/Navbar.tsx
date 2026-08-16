'use client';

import { useRouter, usePathname } from 'next/navigation';
import Image from 'next/image';
import { useEffect, useState } from 'react';
import { useTranslate } from '@/lib/hooks/useTranslate';
import { useLocale } from '@/lib/hooks/useLocale';

interface NavItem {
    label: string;
    path: string;
    badge?: number;
}

export default function Navbar() {
    const router = useRouter();
    const pathname = usePathname();
    const locale = useLocale();
    const skipTranslation = locale === 'fr';

    const [isLoggedIn, setIsLoggedIn] = useState<boolean | null>(null);
    const [userRole, setUserRole] = useState<string | null>(null);
    const [unreadCount, setUnreadCount] = useState(0);

    // Translate labels (only the text, not the path)
    const { translated: homeLabel, loading: homeLoading } = useTranslate('Accueil', { sourceLang: 'fr', skip: skipTranslation });
    const { translated: generateLabel, loading: generateLoading } = useTranslate('Générer', { sourceLang: 'fr', skip: skipTranslation });
    const generateLabelFinal = locale === 'ar' ? 'استخراج المعلومات' : generateLabel;
    const { translated: historyLabel, loading: historyLoading } = useTranslate('Historique', { sourceLang: 'fr', skip: skipTranslation });
    const { translated: alertsLabel, loading: alertsLoading } = useTranslate('Alertes', { sourceLang: 'fr', skip: skipTranslation });
    const { translated: signOutLabel, loading: signOutLoading } = useTranslate('Déconnexion', { sourceLang: 'fr', skip: skipTranslation });
    const { translated: signInLabel, loading: signInLoading } = useTranslate('Se connecter', { sourceLang: 'fr', skip: skipTranslation });

    useEffect(() => {
        let isMounted = true;

        const checkAuth = async () => {
            try {
                const res = await fetch('/api/auth/check');
                const data = await res.json();
                if (isMounted) {
                    setIsLoggedIn(data.loggedIn);
                    if (data.loggedIn) {
                        const meRes = await fetch('/api/auth/me');
                        if (meRes.ok) {
                            const meData = await meRes.json();
                            setUserRole(meData.role);
                            if (meData.role === 'admin' || meData.role === 'employee') {
                                const countRes = await fetch('/api/alerts/count');
                                if (countRes.ok) {
                                    const countData = await countRes.json();
                                    setUnreadCount(countData.count || 0);
                                }
                            }
                        }
                    }
                }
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
        setUserRole(null);
        setUnreadCount(0);
        router.push('/login'); // ← static path
    };

    const handleLogin = () => {
        router.push('/login'); // ← static path
    };

    // Language switcher – only sets cookie, does NOT change URL
    const switchLanguage = (newLocale: string) => {
        document.cookie = `lang=${newLocale}; path=/; max-age=${60 * 60 * 24 * 30}`;
        console.log(`🌐 Switching to ${newLocale}`);
        window.location.reload();
    };

    // Base nav items – static paths, no locale prefix
    const navItems: NavItem[] = [
        { label: homeLoading ? '...' : homeLabel, path: '/home' },
        { label: generateLoading ? '...' : generateLabelFinal, path: '/generate' },
        { label: historyLoading ? '...' : historyLabel, path: '/history' },
        { label: 'Workspaces', path: '/workspaces' },
    ];

    if (userRole === 'admin' || userRole === 'employee') {
        navItems.push({
            label: alertsLoading ? '...' : alertsLabel,
            path: '/alerts',
            badge: unreadCount > 0 ? unreadCount : undefined,
        });
    }

    const { translated: logoText, loading: logoLoading } = useTranslate('IntelliTrade', {
        sourceLang: 'en',
        skip: locale === 'en',
    });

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
  {logoLoading ? '...' : logoText}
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
                  flex items-center gap-1
                `}
                            >
                                {item.label}
                                {item.badge !== undefined && item.badge > 0 && (
                                    <span className="ml-1 bg-red-500 text-white text-xs rounded-full px-2 py-0.5">
                    {item.badge}
                  </span>
                                )}
                            </button>
                        ))}
                    </div>
                </div>
                <div className="flex items-center gap-4">
                    {/* Language switcher */}
                    <div className="flex items-center gap-1">
                        <button
                            onClick={() => switchLanguage('fr')}
                            className={`text-xs px-2 py-1 rounded transition ${
                                locale === 'fr' ? 'bg-blue-600 text-white' : 'text-slate-600 hover:bg-slate-100'
                            }`}
                        >
                            FR
                        </button>
                        <button
                            onClick={() => switchLanguage('en')}
                            className={`text-xs px-2 py-1 rounded transition ${
                                locale === 'en' ? 'bg-blue-600 text-white' : 'text-slate-600 hover:bg-slate-100'
                            }`}
                        >
                            EN
                        </button>
                        <button
                            onClick={() => switchLanguage('ar')}
                            className={`text-xs px-2 py-1 rounded transition ${
                                locale === 'ar' ? 'bg-blue-600 text-white' : 'text-slate-600 hover:bg-slate-100'
                            }`}
                        >
                            AR
                        </button>
                    </div>

                    <div>
                        {isLoggedIn === null ? (
                            <span className="text-sm text-slate-400">…</span>
                        ) : isLoggedIn ? (
                            <button
                                onClick={handleSignOut}
                                className="text-sm text-slate-500 hover:text-slate-700 hover:bg-slate-100 px-3 py-1.5 rounded-lg transition"
                            >
                                {signOutLoading ? '...' : signOutLabel}
                            </button>
                        ) : (
                            <button
                                onClick={handleLogin}
                                className="text-sm text-blue-600 hover:text-blue-800 hover:bg-blue-50 px-3 py-1.5 rounded-lg transition font-medium"
                            >
                                {signInLoading ? '...' : signInLabel}
                            </button>
                        )}
                    </div>
                </div>
            </div>
        </nav>
    );
}