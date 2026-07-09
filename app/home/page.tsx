'use client';

import Navbar from '@/components/Navbar';
import { useRouter } from 'next/navigation';

export default function HomePage() {
    const router = useRouter();

    const handleSignOut = () => {
        document.cookie = 'userId=; path=/; expires=Thu, 01 Jan 1970 00:00:01 GMT';
        router.push('/login');
    };

    return (
        <div className="min-h-screen bg-gradient-to-br from-slate-50 to-slate-100">
            {/* 👇 Navbar goes here, before any other content */}
            <Navbar />

            <div className="max-w-6xl mx-auto px-6 pt-8 pb-12">
                {/* Remove the standalone Sign Out button – navbar handles it */}

                {/* Hero */}
                <div className="text-center mb-16">
                    <div className="inline-block px-4 py-1 bg-blue-100 text-blue-700 rounded-full text-sm font-medium mb-4">
                        🚀 Office du Commerce de la Tunisie
                    </div>
                    <h1 className="text-5xl font-bold text-slate-900 mb-4">
                        Trade Intelligence Platform
                    </h1>
                    <p className="text-xl text-slate-600 max-w-3xl mx-auto">
                        Generate professional PDF reports and visual chart analysis from
                        commodity trade data using AI-powered insights.
                    </p>
                </div>

                {/* Feature Cards */}
                <div className="grid md:grid-cols-3 gap-8 mb-16">
                    <div className="bg-white rounded-2xl shadow-sm hover:shadow-xl transition-all duration-300 p-8 border border-slate-100">
                        <div className="w-14 h-14 bg-blue-50 rounded-xl flex items-center justify-center text-2xl mb-5">
                            📄
                        </div>
                        <h3 className="text-xl font-semibold text-slate-900 mb-2">
                            Text Reports
                        </h3>
                        <p className="text-slate-600 leading-relaxed">
                            Generate detailed textual analysis reports in PDF format. Ask
                            questions and get professional insights from trade data.
                        </p>
                    </div>

                    <div className="bg-white rounded-2xl shadow-sm hover:shadow-xl transition-all duration-300 p-8 border border-slate-100">
                        <div className="w-14 h-14 bg-purple-50 rounded-xl flex items-center justify-center text-2xl mb-5">
                            📊
                        </div>
                        <h3 className="text-xl font-semibold text-slate-900 mb-2">
                            Chart Analysis
                        </h3>
                        <p className="text-slate-600 leading-relaxed">
                            Create visual chart analysis with interactive data visualization.
                            Compare trends and patterns across commodities and time periods.
                        </p>
                    </div>

                    <div className="bg-white rounded-2xl shadow-sm hover:shadow-xl transition-all duration-300 p-8 border border-slate-100">
                        <div className="w-14 h-14 bg-green-50 rounded-xl flex items-center justify-center text-2xl mb-5">
                            💾
                        </div>
                        <h3 className="text-xl font-semibold text-slate-900 mb-2">
                            Report History
                        </h3>
                        <p className="text-slate-600 leading-relaxed">
                            Save, search, and manage all your generated reports. Access
                            previous analyses anytime with our built-in history system.
                        </p>
                    </div>
                </div>

                {/* Quick Actions */}
                <div className="bg-white rounded-3xl shadow-lg p-10 border border-slate-100">
                    <h2 className="text-2xl font-bold text-slate-900 text-center mb-8">
                        Quick Actions
                    </h2>
                    <div className="grid sm:grid-cols-2 gap-4 max-w-2xl mx-auto">
                        <button
                            onClick={() => router.push('/generate')}
                            className="flex items-center justify-center gap-3 px-6 py-4 bg-blue-600 text-white rounded-xl hover:bg-blue-700 transition-all duration-200 font-medium shadow-sm hover:shadow-md"
                        >
                            <span>📄</span>
                            Generate Report
                        </button>
                        <button
                            onClick={() => router.push('/history')}
                            className="flex items-center justify-center gap-3 px-6 py-4 bg-slate-700 text-white rounded-xl hover:bg-slate-800 transition-all duration-200 font-medium shadow-sm hover:shadow-md"
                        >
                            <span>📋</span>
                            View History
                        </button>
                    </div>
                </div>
            </div>
        </div>
    );
}