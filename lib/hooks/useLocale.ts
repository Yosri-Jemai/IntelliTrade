// lib/hooks/useLocale.ts
import { useEffect, useState } from 'react';

export function useLocale(): string {
    const [locale, setLocale] = useState('fr');

    useEffect(() => {
        const cookieValue = document.cookie
            .split('; ')
            .find(row => row.startsWith('lang='))
            ?.split('=')[1];
        console.log('🍪 useLocale – cookie:', cookieValue);
        if (cookieValue && ['fr', 'en', 'ar'].includes(cookieValue)) {
            // eslint-disable-next-line react-hooks/set-state-in-effect
            setLocale(cookieValue);
        }
    }, []);

    return locale;
}