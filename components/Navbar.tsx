'use client';

import { useRouter, usePathname } from 'next/navigation';

export default function Navbar() {
    const router = useRouter();
    const pathname = usePathname();

    const handleSignOut = () => {
        document.cookie = 'userId=; path=/; expires=Thu, 01 Jan 1970 00:00:01 GMT';
        router.push('/login');
    };

    const navItems = [
        { label: 'Home', path: '/home' },
        { label: 'Generate', path: '/generate' },
        { label: 'History', path: '/history' },
    ];

    return (
        <nav className="bg-white border-b border-slate-200 px-6 py-4 shadow-sm">
            <div className="max-w-6xl mx-auto flex flex-wrap items-center justify-between">
                <div className="flex items-center gap-8">
          <span className="font-bold text-slate-900 text-lg">
            📊 Trade Intel
          </span>
                    <div className="flex gap-4">
                        {navItems.map((item) => (
                            <button
                                key={item.path}
                                onClick={() => router.push(item.path)}
                                className={`text-sm font-medium transition-colors ${
                                    pathname === item.path
                                        ? 'text-blue-600'
                                        : 'text-slate-600 hover:text-slate-900'
                                }`}
                            >
                                {item.label}
                            </button>
                        ))}
                    </div>
                </div>
                <button
                    onClick={handleSignOut}
                    className="text-sm text-slate-500 hover:text-slate-700"
                >
                    Sign Out
                </button>
            </div>
        </nav>
    );
}