import { useState, useEffect } from 'react';
import { useLocale } from '@/lib/hooks/useLocale';

export function useTranslate(text: string, options?: { sourceLang?: string; skip?: boolean }) {
    const locale = useLocale();
    const [translated, setTranslated] = useState(text);
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState<string | null>(null);

    useEffect(() => {
        // Skip translation if the text is empty or if skip is true
        if (!text || options?.skip) {
            // eslint-disable-next-line react-hooks/set-state-in-effect
            setTranslated(text);
            return;
        }

        // If the target language is the same as the source, return the original
        const sourceLang = options?.sourceLang || 'fr';
        if (locale === sourceLang) {
            // eslint-disable-next-line react-hooks/set-state-in-effect
            setTranslated(text);
            return;
        }

        const translate = async () => {
            setLoading(true);
            setError(null);
            try {
                console.log(`🔄 useTranslate – translating "${text}" to ${locale}`);
                const res = await fetch('/api/translate', {
                    method: 'POST',
                    headers: { 'Content-Type': 'application/json' },
                    body: JSON.stringify({
                        text,
                        targetLang: locale,
                        sourceLang,
                    }),
                });
                const data = await res.json();
                if (data.translatedText) {
                    // eslint-disable-next-line react-hooks/set-state-in-effect
                    setTranslated(data.translatedText);
                } else {
                    // eslint-disable-next-line react-hooks/set-state-in-effect
                    setTranslated(text); // fallback to original
                }
            } catch {
                setError('Translation failed');
                // eslint-disable-next-line react-hooks/set-state-in-effect
                setTranslated(text);
            } finally {
                setLoading(false);
            }
        };

        translate();
    }, [text, locale, options?.sourceLang, options?.skip]);


    return { translated, loading, error };
}