'use client';

import { useState, useEffect, useRef } from 'react';
import { useTranslate } from '@/lib/hooks/useTranslate';
import { useLocale } from '@/lib/hooks/useLocale';

interface Message {
    id: string;
    role: 'user' | 'assistant';
    content: string;
    timestamp: Date;
}

interface StoredMessage {
    id: string;
    role: 'user' | 'assistant';
    content: string;
    timestamp: string;
}

// Helper: convert Float32Array PCM to WAV Blob
function float32ArrayToWav(audioData: Float32Array[], sampleRate: number = 16000): Blob {
    const numChannels = 1;
    const bitsPerSample = 16;
    const samples = audioData.reduce<number[]>((acc, arr) => {
        acc.push(...arr);
        return acc;
    }, []);

    const dataLength = samples.length * 2; // 16-bit
    const buffer = new ArrayBuffer(44 + dataLength);
    const view = new DataView(buffer);

    writeString(view, 0, 'RIFF');
    view.setUint32(4, 36 + dataLength, true);
    writeString(view, 8, 'WAVE');
    writeString(view, 12, 'fmt ');
    view.setUint32(16, 16, true);
    view.setUint16(20, 1, true); // PCM
    view.setUint16(22, numChannels, true);
    view.setUint32(24, sampleRate, true);
    view.setUint32(28, sampleRate * numChannels * 2, true);
    view.setUint16(32, numChannels * 2, true);
    view.setUint16(34, bitsPerSample, true);
    writeString(view, 36, 'data');
    view.setUint32(40, dataLength, true);

    let offset = 44;
    for (let i = 0; i < samples.length; i++) {
        let s = Math.max(-1, Math.min(1, samples[i]));
        s = s < 0 ? s * 0x8000 : s * 0x7FFF;
        view.setInt16(offset, s, true);
        offset += 2;
    }

    return new Blob([buffer], { type: 'audio/wav' });
}

function writeString(view: DataView, offset: number, string: string) {
    for (let i = 0; i < string.length; i++) {
        view.setUint8(offset + i, string.charCodeAt(i));
    }
}

// ----------------------------------------------------------------------------
// Chatbot component – accepts workspaceId and fullscreen prop
// ----------------------------------------------------------------------------
export default function Chatbot({
                                    workspaceId,
                                    fullscreen = false,
                                }: {
    workspaceId?: number;
    fullscreen?: boolean;
}) {
    const locale = useLocale();
    const skipTranslation = locale === 'fr';

    const [isOpen, setIsOpen] = useState(false);
    const [messages, setMessages] = useState<Message[]>([]);
    const [input, setInput] = useState('');
    const [loading, setLoading] = useState(false);
    const [sessionId, setSessionId] = useState<string | null>(null);
    const messagesEndRef = useRef<HTMLDivElement>(null);

    // STT states – using Web Audio API
    const [isRecording, setIsRecording] = useState(false);
    const [isProcessingSTT, setIsProcessingSTT] = useState(false);
    const [audioData, setAudioData] = useState<Float32Array[]>([]);
    const audioContextRef = useRef<AudioContext | null>(null);
    const sourceRef = useRef<MediaStreamAudioSourceNode | null>(null);
    const processorRef = useRef<ScriptProcessorNode | null>(null);
    const streamRef = useRef<MediaStream | null>(null);

    // Permanent welcome message
    const welcomeText = "Bonjour ! Je suis votre assistant commercial.\n\nJe peux vous aider à obtenir des données précises sur les importations, exportations, et autres statistiques commerciales de la Tunisie. Posez-moi vos questions en langage naturel, et je vous répondrai avec des chiffres clairs et structurés.";
    const { translated: translatedWelcome, loading: welcomeLoading } = useTranslate(welcomeText, {
        sourceLang: 'fr',
        skip: skipTranslation,
    });

    const { translated: placeholder, loading: placeholderLoading } = useTranslate('Écrivez votre question...', {
        sourceLang: 'fr',
        skip: skipTranslation,
    });
    const { translated: sendLabel, loading: sendLoading } = useTranslate('Envoyer', {
        sourceLang: 'fr',
        skip: skipTranslation,
    });
    const { translated: assistantTitle, loading: titleLoading } = useTranslate('Assistant OCT', {
        sourceLang: 'fr',
        skip: skipTranslation,
    });
    const { translated: clearHistoryLabel, loading: clearLoading } = useTranslate('Effacer l\'historique', {
        sourceLang: 'fr',
        skip: skipTranslation,
    });
    const { translated: micTooltipStart, loading: micStartLoading } = useTranslate('Démarrer la dictée vocale', {
        sourceLang: 'fr',
        skip: skipTranslation,
    });
    const { translated: micTooltipStop, loading: micStopLoading } = useTranslate('Arrêter l\'enregistrement', {
        sourceLang: 'fr',
        skip: skipTranslation,
    });

    // 1. Initialize session ID only on the client side
    useEffect(() => {
        const stored = localStorage.getItem('chatSessionId');
        let id: string;
        if (stored) {
            id = stored;
        } else {
            id = crypto.randomUUID ? crypto.randomUUID() : Math.random().toString(36).substring(2, 15);
            localStorage.setItem('chatSessionId', id);
        }
        // eslint-disable-next-line react-hooks/set-state-in-effect
        setSessionId(id);
    }, []);

    // 2. Load message history once sessionId is set
    useEffect(() => {
        if (!sessionId) return;
        const saved = localStorage.getItem(`chatHistory_${sessionId}`);
        if (saved) {
            try {
                const parsed: StoredMessage[] = JSON.parse(saved);
                const withDates = parsed.map((m) => ({
                    ...m,
                    timestamp: new Date(m.timestamp),
                }));
                // eslint-disable-next-line react-hooks/set-state-in-effect
                setMessages(withDates);
            } catch {
                // ignore corrupted data
            }
        }
    }, [sessionId]);

    // 3. Save messages to localStorage whenever they change
    useEffect(() => {
        if (!sessionId) return;
        const toSave = messages.filter((m) => m.id !== 'welcome');
        localStorage.setItem(`chatHistory_${sessionId}`, JSON.stringify(toSave));
    }, [messages, sessionId]);

    // 4. Scroll to bottom on new messages
    useEffect(() => {
        if (messagesEndRef.current) {
            messagesEndRef.current.scrollIntoView({ behavior: 'smooth' });
        }
    }, [messages]);

    // ----- STT functions (Web Audio API) -----
    const startRecording = async () => {
        try {
            const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
            streamRef.current = stream;
            const audioContext = new AudioContext({ sampleRate: 16000 });
            audioContextRef.current = audioContext;
            const source = audioContext.createMediaStreamSource(stream);
            sourceRef.current = source;
            const processor = audioContext.createScriptProcessor(4096, 1, 1);
            processorRef.current = processor;

            setAudioData([]); // reset

            processor.onaudioprocess = (e) => {
                const inputData = e.inputBuffer.getChannelData(0);
                setAudioData((prev) => [...prev, new Float32Array(inputData)]);
            };

            source.connect(processor);
            processor.connect(audioContext.destination);

            setIsRecording(true);
        } catch (err) {
            console.error('Microphone access denied:', err);
        }
    };

    const stopRecording = () => {
        if (audioContextRef.current && sourceRef.current && processorRef.current) {
            sourceRef.current.disconnect();
            processorRef.current.disconnect();
            audioContextRef.current.close();
            if (streamRef.current) {
                streamRef.current.getTracks().forEach(track => track.stop());
            }
            setIsRecording(false);
            setIsProcessingSTT(true);

            // Convert audioData to WAV
            const wavBlob = float32ArrayToWav(audioData, 16000);

            const formData = new FormData();
            formData.append('audio', wavBlob, 'recording.wav');

            fetch('http://localhost:8000/stt', {
                method: 'POST',
                body: formData,
            })
                .then((res) => res.json())
                .then((data) => {
                    if (data.text) {
                        // Set input field and send immediately
                        setInput(data.text);
                        sendMessage(data.text);
                    } else {
                        console.error('STT error:', data.error);
                    }
                })
                .catch((err) => console.error('STT fetch error:', err))
                .finally(() => {
                    setIsProcessingSTT(false);
                    setAudioData([]);
                });

            // Cleanup refs
            audioContextRef.current = null;
            sourceRef.current = null;
            processorRef.current = null;
            streamRef.current = null;
        }
    };

    // ----- Send message (now accepts optional text) -----
    const sendMessage = async (messageText?: string) => {
        const textToSend = (messageText || input).trim();
        if (!textToSend || loading || !sessionId) return;

        const userMessage: Message = {
            id: Date.now().toString(),
            role: 'user',
            content: textToSend,
            timestamp: new Date(),
        };
        setMessages((prev) => [...prev, userMessage]);
        setInput(''); // clear input
        setLoading(true);

        // Choose the correct webhook URL based on workspaceId
        const baseUrl = workspaceId
            ? 'http://localhost:5678/webhook/e42de1a4-256f-4240-a25c-669eba9285ec/chat' // new workflow URL
            : 'http://localhost:5678/webhook/87afd441-352e-4cac-a97a-120feb3a95e7/chat'; // existing

        const payload: { chatInput: string; sessionId: string; workspaceId?: number } = {
            chatInput: textToSend,
            sessionId: sessionId,
        };
        if (workspaceId) {
            payload.workspaceId = workspaceId;
        }

        try {
            const res = await fetch(baseUrl, {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify(payload),
            });

            const text = await res.text();
            console.log('Raw response:', text);

            let data;
            try {
                data = JSON.parse(text);
            } catch {
                throw new Error('Invalid JSON response from server');
            }

            if (!res.ok) {
                const errorMsg = data.message || data.error || `HTTP ${res.status}`;
                throw new Error(errorMsg);
            }

            const botContent = data.answer || data.output || 'Désolé, je n’ai pas pu obtenir de réponse.';

            const botMessage: Message = {
                id: (Date.now() + 1).toString(),
                role: 'assistant',
                content: botContent,
                timestamp: new Date(),
            };
            setMessages((prev) => [...prev, botMessage]);
        } catch (error) {
            console.error('Chat error:', error);
            const errorMessage: Message = {
                id: (Date.now() + 1).toString(),
                role: 'assistant',
                content: `${error instanceof Error ? error.message : 'Erreur de connexion au serveur.'}`,
                timestamp: new Date(),
            };
            setMessages((prev) => [...prev, errorMessage]);
        } finally {
            setLoading(false);
        }
    };

    const clearHistory = () => {
        setMessages([]);
        if (sessionId) {
            localStorage.removeItem(`chatHistory_${sessionId}`);
        }
    };

    // ----- Render logic -----
    // If fullscreen, render the chat directly (no floating button, no toggle)
    if (fullscreen) {
        return (
            <div className="flex flex-col h-full bg-white rounded-xl shadow-md border border-slate-200">
                {/* Header */}
                <div className="flex items-center justify-between p-3 border-b border-slate-200 bg-slate-50 rounded-t-xl">
                    <span className="font-semibold text-slate-800">
                        {titleLoading ? '...' : assistantTitle}
                    </span>
                    <button
                        onClick={clearHistory}
                        className="text-xs text-slate-400 hover:text-slate-600 transition"
                        title={clearLoading ? 'Effacer l\'historique' : clearHistoryLabel}
                    >
                        🗑️
                    </button>
                </div>

                {/* Messages */}
                <div className="flex-1 overflow-y-auto p-3 space-y-2">
                    {/* Permanent welcome message */}
                    <div className="p-2 rounded-lg max-w-[80%] bg-slate-100">
                        <div className="text-sm text-slate-800 whitespace-pre-wrap">
                            {welcomeLoading ? '...' : translatedWelcome}
                        </div>
                        <div className="text-[10px] text-slate-400 mt-1 text-right">
                            {new Date().toLocaleTimeString()}
                        </div>
                    </div>

                    {/* Conversation messages */}
                    {messages.map((msg) => (
                        <div
                            key={msg.id}
                            className={`p-2 rounded-lg max-w-[80%] ${
                                msg.role === 'user'
                                    ? 'bg-blue-100 ml-auto'
                                    : 'bg-slate-100'
                            }`}
                        >
                            <div className="text-sm text-slate-800 whitespace-pre-wrap">
                                {msg.content}
                            </div>
                            <div className="text-[10px] text-slate-400 mt-1 text-right">
                                {new Date(msg.timestamp).toLocaleTimeString()}
                            </div>
                        </div>
                    ))}
                    {loading && (
                        <div className="bg-slate-100 p-2 rounded-lg max-w-[80%]">
                            <span className="text-sm text-slate-500">…</span>
                        </div>
                    )}
                    <div ref={messagesEndRef} />
                </div>

                {/* Input area with microphone */}
                <div className="p-3 border-t border-slate-200 flex gap-2">
                    <input
                        value={input}
                        onChange={(e) => setInput(e.target.value)}
                        onKeyDown={(e) => e.key === 'Enter' && sendMessage()}
                        placeholder={placeholderLoading ? 'Écrivez votre question...' : placeholder}
                        className="flex-1 p-2 border border-slate-300 rounded-lg text-sm text-slate-800 placeholder-slate-400 focus:ring-2 focus:ring-blue-500 focus:border-blue-500 outline-none"
                        disabled={loading || isProcessingSTT}
                    />
                    <button
                        onClick={isRecording ? stopRecording : startRecording}
                        disabled={loading || isProcessingSTT}
                        className={`p-2 rounded-lg transition ${
                            isRecording ? 'bg-red-600 hover:bg-red-700' : 'bg-green-600 hover:bg-green-700'
                        } text-white disabled:opacity-50`}
                        title={
                            isRecording
                                ? micStopLoading
                                    ? 'Arrêter l\'enregistrement'
                                    : micTooltipStop
                                : micStartLoading
                                    ? 'Démarrer la dictée vocale'
                                    : micTooltipStart
                        }
                    >
                        {isRecording ? '⏹' : '🎤'}
                    </button>
                    <button
                        onClick={() => sendMessage()}
                        disabled={loading || isProcessingSTT}
                        className="p-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition disabled:opacity-50"
                    >
                        {sendLoading ? '...' : sendLabel}
                    </button>
                </div>
            </div>
        );
    }

    // ----- Non‑fullscreen mode (floating button + popup) -----
    return (
        <>
            {/* Floating button */}
            <button
                onClick={() => setIsOpen(!isOpen)}
                className="fixed bottom-6 right-6 bg-blue-600 text-white p-4 rounded-full shadow-lg hover:bg-blue-700 transition z-50"
            >
                💬
            </button>

            {/* Chat window */}
            {isOpen && (
                <div className="fixed bottom-24 right-6 w-96 h-[500px] bg-white rounded-2xl shadow-xl border border-slate-200 flex flex-col z-50">
                    {/* Header */}
                    <div className="flex items-center justify-between p-3 border-b border-slate-200 bg-slate-50 rounded-t-2xl">
                        <span className="font-semibold text-slate-800">
                            {titleLoading ? '...' : assistantTitle}
                        </span>
                        <div className="flex items-center gap-2">
                            <button
                                onClick={clearHistory}
                                className="text-xs text-slate-400 hover:text-slate-600 transition"
                                title={clearLoading ? 'Effacer l\'historique' : clearHistoryLabel}
                            >
                                🗑️
                            </button>
                            <button
                                onClick={() => setIsOpen(false)}
                                className="text-slate-400 hover:text-slate-600 transition"
                            >
                                ✕
                            </button>
                        </div>
                    </div>

                    {/* Messages */}
                    <div className="flex-1 overflow-y-auto p-3 space-y-2">
                        {/* Permanent welcome message */}
                        <div className="p-2 rounded-lg max-w-[80%] bg-slate-100">
                            <div className="text-sm text-slate-800 whitespace-pre-wrap">
                                {welcomeLoading ? '...' : translatedWelcome}
                            </div>
                            <div className="text-[10px] text-slate-400 mt-1 text-right">
                                {new Date().toLocaleTimeString()}
                            </div>
                        </div>

                        {/* Conversation messages */}
                        {messages.map((msg) => (
                            <div
                                key={msg.id}
                                className={`p-2 rounded-lg max-w-[80%] ${
                                    msg.role === 'user'
                                        ? 'bg-blue-100 ml-auto'
                                        : 'bg-slate-100'
                                }`}
                            >
                                <div className="text-sm text-slate-800 whitespace-pre-wrap">
                                    {msg.content}
                                </div>
                                <div className="text-[10px] text-slate-400 mt-1 text-right">
                                    {new Date(msg.timestamp).toLocaleTimeString()}
                                </div>
                            </div>
                        ))}
                        {loading && (
                            <div className="bg-slate-100 p-2 rounded-lg max-w-[80%]">
                                <span className="text-sm text-slate-500">…</span>
                            </div>
                        )}
                        <div ref={messagesEndRef} />
                    </div>

                    {/* Input area with microphone */}
                    <div className="p-3 border-t border-slate-200 flex gap-2">
                        <input
                            value={input}
                            onChange={(e) => setInput(e.target.value)}
                            onKeyDown={(e) => e.key === 'Enter' && sendMessage()}
                            placeholder={placeholderLoading ? 'Écrivez votre question...' : placeholder}
                            className="flex-1 p-2 border border-slate-300 rounded-lg text-sm text-slate-800 placeholder-slate-400 focus:ring-2 focus:ring-blue-500 focus:border-blue-500 outline-none"
                            disabled={loading || isProcessingSTT}
                        />
                        <button
                            onClick={isRecording ? stopRecording : startRecording}
                            disabled={loading || isProcessingSTT}
                            className={`p-2 rounded-lg transition ${
                                isRecording ? 'bg-red-600 hover:bg-red-700' : 'bg-green-600 hover:bg-green-700'
                            } text-white disabled:opacity-50`}
                            title={
                                isRecording
                                    ? micStopLoading
                                        ? 'Arrêter l\'enregistrement'
                                        : micTooltipStop
                                    : micStartLoading
                                        ? 'Démarrer la dictée vocale'
                                        : micTooltipStart
                            }
                        >
                            {isRecording ? '⏹' : '🎤'}
                        </button>
                        <button
                            onClick={() => sendMessage()}
                            disabled={loading || isProcessingSTT}
                            className="p-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition disabled:opacity-50"
                        >
                            {sendLoading ? '...' : sendLabel}
                        </button>
                    </div>
                </div>
            )}
        </>
    );
}