'use client';

interface StatusMessageProps {
    message: string;
    type: 'loading' | 'error' | 'idle';
}

export default function StatusMessage({ message, type }: StatusMessageProps) {
    if (!message || type === 'idle') return null;

    const isError = type === 'error';
    const isLoading = type === 'loading';

    const baseClasses = 'mt-4 py-3 px-4 rounded-xl text-sm transition-all';
    const typeClasses = isError
        ? 'bg-red-50 text-red-700'
        : 'bg-blue-50 text-blue-700';

    return (
        <div className={`${baseClasses} ${typeClasses}`}>
            {isLoading && (
                <span className="inline-block w-3.5 h-3.5 border-2 border-blue-500 border-t-transparent rounded-full animate-spin mr-2 align-middle" />
            )}
            {message}
        </div>
    );
}