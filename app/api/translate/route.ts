import { NextResponse } from 'next/server';

// Use your LibreTranslate instance (self-hosted or public)
const LIBRETRANSLATE_URL = 'http://localhost:5000/translate';

export async function POST(request: Request) {
    try {
        const { text, targetLang, sourceLang } = await request.json();

        if (!text || !targetLang) {
            return NextResponse.json({ error: 'Missing text or targetLang' }, { status: 400 });
        }

        const response = await fetch(LIBRETRANSLATE_URL, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({
                q: text,                     // text to translate
                source: sourceLang || 'fr',  // source language (auto-detect if 'auto'? LibreTranslate supports 'auto')
                target: targetLang,          // target language
                format: 'text',              // output format
            }),
        });

        const data = await response.json();

        // LibreTranslate returns { translatedText: "..." }
        const translatedText = data.translatedText || text;

        return NextResponse.json({ translatedText });
    } catch (error) {
        console.error('Translation error:', error);
        return NextResponse.json({ error: 'Translation failed' }, { status: 500 });
    }
}