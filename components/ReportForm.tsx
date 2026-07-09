// app/components/ReportForm.tsx
'use client';

import React from 'react';
import StatusMessage from './StatusMessage';

interface ReportFormProps {
    isActive: boolean;
    question: string;
    onQuestionChange: (value: string) => void;
    onExampleClick: (text: string) => void;
    onGenerate: () => void;
    isLoading: boolean;
    status: { message: string; type: 'loading' | 'error' | 'idle' };
}

const EXAMPLES = [
    'top 5 exported commodities for Tunisia in 2015',
    'total import value by category for France',
    'compare exports and imports for Germany in 2016',
];

export default function ReportForm({
                                       isActive,
                                       question,
                                       onQuestionChange,
                                       onExampleClick,
                                       onGenerate,
                                       isLoading,
                                       status,
                                   }: ReportFormProps) {
    if (!isActive) return null;

    return (
        <div className="bg-white rounded-xl p-8 w-full max-w-[600px] shadow-[0_1px_4px_rgba(0,0,0,0.08)] border-l-4 border-l-[#3b82f6] mb-6">
            <h2 className="text-base font-semibold text-[#1a2b4c] mb-1.5">
                Generate Text Report
            </h2>
            <p className="text-[13px] text-[#7f8c8d] mb-5">
                Ask a question and get a professional PDF report with analysis
            </p>

            <textarea
                className="w-full p-3 border border-[#e8ecf0] rounded-lg text-sm font-sans resize-y min-h-[80px] text-[#2c3e50] outline-none transition-colors duration-200 focus:border-[#3b82f6]"
                placeholder="e.g. top 5 exported commodities for Tunisia in 2015"
                value={question}
                onChange={(e) => onQuestionChange(e.target.value)}
            />

            <div className="flex flex-wrap gap-2 mt-3">
                {EXAMPLES.map((text) => (
                    <button
                        key={text}
                        className="py-1.5 px-3 bg-[#f4f6f9] border border-[#e8ecf0] rounded-full text-xs text-[#5b6b82] cursor-pointer transition-all duration-200 hover:bg-[#eaf2ff] hover:border-[#3b82f6] hover:text-[#1a2b4c]"
                        onClick={() => onExampleClick(text)}
                    >
                        {text}
                    </button>
                ))}
            </div>

            <button
                className="w-full py-3 bg-[#1a2b4c] text-white border-none rounded-lg text-[15px] font-medium cursor-pointer transition-colors duration-200 hover:bg-[#2c4a7c] disabled:bg-[#b0b8c1] disabled:cursor-not-allowed mt-3.5"
                onClick={onGenerate}
                disabled={isLoading}
            >
                Generate Report
            </button>

            <StatusMessage message={status.message} type={status.type} />
        </div>
    );
}