// app/components/StatusMessage.tsx
'use client';

import React from 'react';

interface StatusMessageProps {
    message: string;
    type: 'loading' | 'error' | 'idle';
}

export default function StatusMessage({ message, type }: StatusMessageProps) {
    if (!message || type === 'idle') return null;

    const isError = type === 'error';
    const isLoading = type === 'loading';

    const baseClasses =
        'mt-4 py-3 px-4 rounded-lg text-[13px] transition-all duration-200';
    const typeClasses = isError
        ? 'bg-[#fef0f0] text-[#c0392b]'
        : 'bg-[#eaf2ff] text-[#1a2b4c]';

    return (
        <div className={`${baseClasses} ${typeClasses}`}>
            {isLoading && (
                <span className="inline-block w-3.5 h-3.5 border-2 border-[#3b82f6] border-t-transparent rounded-full animate-spin mr-2 align-middle" />
            )}
            {message}
        </div>
    );
}