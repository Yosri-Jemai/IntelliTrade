'use client';

import { useTranslate } from '@/lib/hooks/useTranslate';
import { useLocale } from '@/lib/hooks/useLocale';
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
    const locale = useLocale();
    const skipTranslation = locale === 'fr';

    const { translated: title, loading: titleLoading } = useTranslate('Rapport texte', {
        sourceLang: 'fr',
        skip: skipTranslation,
    });
    const { translated: description, loading: descLoading } = useTranslate(
        'Posez une question pour générer un rapport professionnel en PDF.',
        { sourceLang: 'fr', skip: skipTranslation }
    );
    const { translated: placeholder, loading: placeholderLoading } = useTranslate(
        'Ex. : top 5 exported commodities for Tunisia in 2015',
        { sourceLang: 'fr', skip: skipTranslation }
    );
    const { translated: buttonText, loading: buttonLoading } = useTranslate(
        'Générer le rapport',
        { sourceLang: 'fr', skip: skipTranslation }
    );

    if (!isActive) return null;

    return (
        <div className="bg-white rounded-2xl p-8 w-full max-w-2xl mx-auto shadow-md border border-slate-200 mb-6">
            <h2 className="text-lg font-semibold text-slate-900 mb-1.5">
                📄 {titleLoading ? '...' : title}
            </h2>
            <p className="text-sm text-slate-500 mb-5">{descLoading ? '...' : description}</p>

            <textarea
                className="w-full p-3 border border-slate-300 rounded-xl text-slate-800 placeholder-slate-400 bg-white resize-y min-h-[80px] outline-none transition focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                placeholder={placeholderLoading ? '...' : placeholder}
                value={question}
                onChange={(e) => onQuestionChange(e.target.value)}
            />

            <div className="flex flex-wrap gap-2 mt-3">
                {EXAMPLES.map((text) => (
                    <button
                        key={text}
                        className="py-1.5 px-3 bg-slate-100 border border-slate-200 rounded-full text-xs text-slate-600 hover:bg-blue-50 hover:border-blue-300 hover:text-blue-700 transition"
                        onClick={() => onExampleClick(text)}
                    >
                        {text}
                    </button>
                ))}
            </div>

            <button
                className="w-full py-3 bg-blue-600 text-white rounded-xl font-medium hover:bg-blue-700 transition shadow-sm disabled:opacity-60 disabled:cursor-not-allowed mt-3.5"
                onClick={onGenerate}
                disabled={isLoading}
            >
                {buttonLoading ? '...' : buttonText}
            </button>

            <StatusMessage message={status.message} type={status.type} />
        </div>
    );
}