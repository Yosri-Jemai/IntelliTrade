'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import Image from 'next/image';
import { useTranslate } from '@/lib/hooks/useTranslate';
import { useLocale } from '@/lib/hooks/useLocale';

export default function LoginPage() {
    const router = useRouter();
    const locale = useLocale();
    const skipTranslation = locale === 'fr';

    const [email, setEmail] = useState('yosrii.jemaiii@gmail.com');
    const [password, setPassword] = useState('123456');
    const [error, setError] = useState('');
    const [loading, setLoading] = useState(false);

    // Translate UI texts
    const { translated: title, loading: titleLoading } = useTranslate('Intelligence Commerciale', { sourceLang: 'fr', skip: skipTranslation });
    const { translated: subtitle, loading: subtitleLoading } = useTranslate('Office du Commerce de la Tunisie', { sourceLang: 'fr', skip: skipTranslation });
    const { translated: emailLabel, loading: emailLabelLoading } = useTranslate('Email', { sourceLang: 'fr', skip: skipTranslation });
    const { translated: passwordLabel, loading: passwordLabelLoading } = useTranslate('Mot de passe', { sourceLang: 'fr', skip: skipTranslation });
    const { translated: emailPlaceholder, loading: emailPlaceholderLoading } = useTranslate('exemple@domaine.tn', { sourceLang: 'fr', skip: skipTranslation });
    const { translated: passwordPlaceholder, loading: passwordPlaceholderLoading } = useTranslate('••••••••', { sourceLang: 'fr', skip: skipTranslation });
    const { translated: loginButton, loading: loginButtonLoading } = useTranslate('Se connecter', { sourceLang: 'fr', skip: skipTranslation });
    const { translated: loggingIn, loading: loggingInLoading } = useTranslate('Connexion...', { sourceLang: 'fr', skip: skipTranslation });
    const { translated: invalidCredentials, loading: invalidCredentialsLoading } = useTranslate('Identifiants invalides', { sourceLang: 'fr', skip: skipTranslation });
    const { translated: networkError, loading: networkErrorLoading } = useTranslate('Erreur réseau, veuillez réessayer', { sourceLang: 'fr', skip: skipTranslation });

    const handleLogin = async (e: React.FormEvent) => {
        e.preventDefault();
        setError('');
        setLoading(true);

        try {
            const res = await fetch('/api/auth/login', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ email, password }),
            });

            if (res.ok) {
                const data = await res.json();
                if (data.role === 'admin') {
                    router.push('/admin');
                } else {
                    router.push('/home');
                }
            } else {
                const data = await res.json();
                setError(data.error || (invalidCredentialsLoading ? 'Identifiants invalides' : invalidCredentials));
            }
        } catch {
            setError(networkErrorLoading ? 'Erreur réseau, veuillez réessayer' : networkError);
        } finally {
            setLoading(false);
        }
    };

    return (
        <div className="min-h-screen flex items-center justify-center bg-slate-100 px-4">
            <div className="bg-white p-10 rounded-2xl shadow-xl w-full max-w-md border border-slate-200">
                <div className="text-center mb-8">
                    <div className="flex justify-center mb-4">
                        <Image
                            src="/oct-logo.png"
                            alt="OCT Logo"
                            width={80}
                            height={80}
                            className="object-contain"
                        />
                    </div>
                    <h1 className="text-3xl font-bold text-slate-900">
                        {titleLoading ? '...' : title}
                    </h1>
                    <p className="text-sm text-slate-500 mt-1">
                        {subtitleLoading ? '...' : subtitle}
                    </p>
                </div>

                <form onSubmit={handleLogin} className="space-y-5">
                    <div>
                        <label className="block text-sm font-semibold text-slate-700 mb-1">
                            {emailLabelLoading ? 'Email' : emailLabel}
                        </label>
                        <input
                            type="email"
                            value={email}
                            onChange={(e) => setEmail(e.target.value)}
                            className="w-full px-4 py-3 border border-slate-300 rounded-xl text-slate-800 placeholder-slate-400 bg-white focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500 transition"
                            placeholder={emailPlaceholderLoading ? 'exemple@domaine.tn' : emailPlaceholder}
                            required
                        />
                    </div>
                    <div>
                        <label className="block text-sm font-semibold text-slate-700 mb-1">
                            {passwordLabelLoading ? 'Mot de passe' : passwordLabel}
                        </label>
                        <input
                            type="password"
                            value={password}
                            onChange={(e) => setPassword(e.target.value)}
                            className="w-full px-4 py-3 border border-slate-300 rounded-xl text-slate-800 placeholder-slate-400 bg-white focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500 transition"
                            placeholder={passwordPlaceholderLoading ? '••••••••' : passwordPlaceholder}
                            required
                        />
                    </div>
                    {error && <div className="text-sm text-red-600 bg-red-50 p-3 rounded-xl">{error}</div>}
                    <button
                        type="submit"
                        disabled={loading}
                        className="w-full py-3 bg-blue-600 text-white rounded-xl font-semibold hover:bg-blue-700 transition disabled:opacity-60 disabled:cursor-not-allowed shadow-sm"
                    >
                        {loading
                            ? (loggingInLoading ? 'Connexion...' : loggingIn)
                            : (loginButtonLoading ? 'Se connecter' : loginButton)}
                    </button>
                </form>
            </div>
        </div>
    );
}