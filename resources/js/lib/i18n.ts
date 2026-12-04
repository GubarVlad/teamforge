import { router, usePage } from '@inertiajs/react';

export type Locale = 'en' | 'ru';

export function useLocale() {
    const page = usePage<{ locale?: Locale; auth?: { user?: any } }>();
    const locale: Locale = page.props.locale === 'ru' ? 'ru' : 'en';

    const t = (en: string, ru: string): string => (locale === 'ru' ? ru : en);

    const switchLocale = (nextLocale: Locale) => {
        if (nextLocale === locale) return;
        router.post(
            '/locale',
            { locale: nextLocale },
            {
                preserveScroll: true,
                preserveState: true,
            },
        );
    };

    return { locale, t, switchLocale };
}

export function formatDuration(totalSeconds: number): string {
    const s = Math.max(0, Math.floor(totalSeconds));
    const hrs = Math.floor(s / 3600);
    const mins = Math.floor((s % 3600) / 60);
    const secs = s % 60;
    const pad = (n: number) => String(n).padStart(2, '0');
    return hrs > 0 ? `${pad(hrs)}:${pad(mins)}:${pad(secs)}` : `${pad(mins)}:${pad(secs)}`;
}
