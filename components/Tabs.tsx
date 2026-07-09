// app/components/Tabs.tsx
'use client';

import React from 'react';

interface TabsProps {
    activeTab: 'report' | 'chart';
    onTabChange: (tab: 'report' | 'chart') => void;
}

export default function Tabs({ activeTab, onTabChange }: TabsProps) {
    return (
        <div className="flex bg-white rounded-xl border border-[#e8ecf0] p-1 mb-8 w-full max-w-[600px]">
            <button
                className={`flex-1 py-2.5 px-5 border-none rounded-[7px] text-sm font-medium transition-all duration-200 cursor-pointer ${
                    activeTab === 'report'
                        ? 'bg-[#1a2b4c] text-white'
                        : 'bg-transparent text-[#7f8c8d] hover:bg-[#f4f6f9] hover:text-[#1a2b4c]'
                }`}
                onClick={() => onTabChange('report')}
            >
                📄 Text Report
            </button>
            <button
                className={`flex-1 py-2.5 px-5 border-none rounded-[7px] text-sm font-medium transition-all duration-200 cursor-pointer ${
                    activeTab === 'chart'
                        ? 'bg-[#1a2b4c] text-white'
                        : 'bg-transparent text-[#7f8c8d] hover:bg-[#f4f6f9] hover:text-[#1a2b4c]'
                }`}
                onClick={() => onTabChange('chart')}
            >
                📊 Chart Analysis
            </button>
        </div>
    );
}