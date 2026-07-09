'use client';

import { useEffect, useRef, useState } from 'react';
import { useRouter } from 'next/navigation';

interface ResultSectionProps {
    visible: boolean;
    title: string;
    pdfUrl: string;
    question: string;
    type: 'report' | 'chart';
}

export default function ResultSection({ visible, title, pdfUrl, question, type }: ResultSectionProps) {
    const iframeRef = useRef<HTMLIFrameElement>(null);
    const downloadLinkRef = useRef<HTMLAnchorElement>(null);
    const router = useRouter();
    const [isFavorite, setIsFavorite] = useState(false);
    const [isSaved, setIsSaved] = useState(false);
    const [saveMessage, setSaveMessage] = useState('');

    useEffect(() => {
        if (visible && pdfUrl) {
            if (iframeRef.current) iframeRef.current.src = pdfUrl;
            if (downloadLinkRef.current) {
                downloadLinkRef.current.href = pdfUrl;
                downloadLinkRef.current.download = 'report.pdf';
            }
        }
    }, [visible, pdfUrl]);

    const handleFavorite = () => setIsFavorite(!isFavorite);

    const handleSave = async () => {
        try {
            const response = await fetch(pdfUrl);
            const blob = await response.blob();
            const reader = new FileReader();

            reader.onload = async () => {
                const base64 = (reader.result as string).split(',')[1];
                const res = await fetch('/api/reports/save', {
                    method: 'POST',
                    headers: { 'Content-Type': 'application/json' },
                    body: JSON.stringify({
                        question,
                        type,
                        pdfBase64: base64,
                        filename: `${type}-${Date.now()}.pdf`,
                    }),
                });
                if (res.ok) {
                    setIsSaved(true);
                    setSaveMessage('✅ Saved to history');
                    setTimeout(() => {
                        setIsSaved(false);
                        setSaveMessage('');
                    }, 3000);
                } else {
                    setSaveMessage('❌ Save failed');
                }
            };
            reader.readAsDataURL(blob);
        } catch {
            setSaveMessage('❌ Error saving');
        }
    };

    if (!visible) return null;

    return (
        <div className="w-full max-w-[900px] mt-4">
            <div className="flex flex-wrap items-center justify-between gap-3 mb-4">
                <h2 className="text-lg font-semibold text-[#1a2b4c]">{title}</h2>

                <div className="flex items-center gap-2">
                    <a
                        ref={downloadLinkRef}
                        className="inline-flex items-center gap-1.5 py-2 px-4 bg-[#3b82f6] text-white rounded-lg text-sm font-medium hover:bg-[#2563eb] transition-colors no-underline cursor-pointer"
                        href="#"
                        download="report.pdf"
                    >
                        ⬇ Download
                    </a>

                    <button
                        onClick={handleFavorite}
                        className={`p-2 rounded-lg border text-sm transition-all ${
                            isFavorite
                                ? 'bg-yellow-50 border-yellow-300 text-yellow-600'
                                : 'bg-white border-[#e8ecf0] text-[#7f8c8d] hover:bg-[#f4f6f9] hover:text-[#1a2b4c]'
                        }`}
                        title={isFavorite ? 'Remove from favorites' : 'Add to favorites'}
                    >
                        {isFavorite ? '⭐' : '☆'}
                    </button>

                    <button
                        onClick={handleSave}
                        className={`p-2 rounded-lg border text-sm transition-all ${
                            isSaved
                                ? 'bg-green-50 border-green-300 text-green-600'
                                : 'bg-white border-[#e8ecf0] text-[#7f8c8d] hover:bg-[#f4f6f9] hover:text-[#1a2b4c]'
                        }`}
                        title="Save this report to your history"
                    >
                        {isSaved ? '✅' : '💾'}
                    </button>

                    <button
                        onClick={() => router.push('/history')}
                        className="p-2 rounded-lg border border-[#e8ecf0] bg-white text-[#7f8c8d] hover:bg-[#f4f6f9] hover:text-[#1a2b4c] transition-all text-sm"
                        title="View all saved reports"
                    >
                        📁
                    </button>
                </div>
            </div>

            {saveMessage && <div className="mb-2 text-sm text-green-600">{saveMessage}</div>}

            <iframe
                ref={iframeRef}
                className="w-full h-[700px] border-none rounded-xl shadow-[0_1px_4px_rgba(0,0,0,0.08)]"
                title="Generated PDF"
            />
        </div>
    );
}