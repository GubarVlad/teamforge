import { Head, Link } from '@inertiajs/react';
import { TopNav } from '@/components/teamforge/TopNav';
import { PillButton } from '@/components/teamforge/Foundations';
import { formatDuration, useLocale } from '@/lib/i18n';
import { cn } from '@/lib/utils';

interface TelemetryEvent {
    id: number;
    member_name: string;
    event_type: string;
    problem_code?: string | null;
    label: string;
    detail?: string | null;
    elapsed_seconds: number;
    duration_seconds: number;
}

export default function AnalyticsIndex({
    room,
    events,
}: {
    room: { name: string; team_id: number; team: { tag: string } } | null;
    events: TelemetryEvent[];
}) {
    const { t } = useLocale();
    const advisorUrl = room
        ? `/analytics/advisor?team=${room.team_id}`
        : '/analytics/advisor';

    return (
        <div className="min-h-screen bg-[#F5F5F7] text-[#1D1D1F]">
            <Head
                title={t(
                    'Post-Contest Telemetry — TeamForge',
                    'Послематчевая телеметрия — TeamForge',
                )}
            />
            <TopNav active="analytics" />

            <main className="mx-auto max-w-[1120px] px-4 py-8 sm:px-6">
                <div className="flex flex-wrap items-start justify-between gap-4">
                    <div>
                        <div className="text-[11px] font-semibold tracking-[0.06em] text-[#6E6E73] uppercase">
                            {room && `${room.team.tag} / `}
                            {t(
                                'POST-CONTEST TELEMETRY',
                                'ПОСЛЕМАТЧЕВАЯ ТЕЛЕМЕТРИЯ',
                            )}
                        </div>
                        <h1 className="mt-1 text-[34px] font-semibold tracking-tight text-[#1D1D1F]">
                            {room?.name ??
                                t(
                                    'No practice rounds yet',
                                    'Пока нет тренировочных раундов',
                                )}
                        </h1>
                    </div>

                    <div className="flex flex-wrap items-center gap-2.5">
                        <Link href={advisorUrl}>
                            <PillButton
                                variant="secondary"
                                className="px-4 py-2 text-[12px]"
                            >
                                {t('Drill Advisor', 'Советник тренировок')}
                            </PillButton>
                        </Link>
                        {room && (
                            <PillButton
                                onClick={() => window.print()}
                                className="px-4 py-2 text-[12px]"
                            >
                                {t('Export PDF', 'Экспорт PDF')}
                            </PillButton>
                        )}
                    </div>
                </div>

                {/* Moments that mattered */}
                <div className="mt-6 rounded-[24px] border border-[#E5E5EA] bg-white p-6">
                    <div className="flex items-center justify-between">
                        <h2 className="text-[18px] font-semibold text-[#1D1D1F]">
                            {t('Moments that mattered', 'Ключевые моменты')}
                        </h2>
                        <Link
                            href={advisorUrl}
                            className="text-[12px] font-medium text-[#0071E3] hover:underline"
                        >
                            {t('Open Drill Advisor', 'Открыть советник')}
                        </Link>
                    </div>

                    <div className="mt-4 divide-y divide-[#F0F0F3]">
                        {events.length === 0 && (
                            <p className="py-3 text-[13px] text-[#6E6E73]">
                                {room
                                    ? t(
                                          'This round has no recorded events yet.',
                                          'В этом раунде пока нет записанных событий.',
                                      )
                                    : t(
                                          'Your team’s round activity will appear here.',
                                          'Здесь появятся события тренировок твоей команды.',
                                      )}
                            </p>
                        )}
                        {events.slice(0, 6).map((ev) => (
                            <div
                                key={ev.id}
                                className="flex flex-wrap items-center gap-4 py-3 text-[13px]"
                            >
                                <span className="font-mono text-[12px] text-[#8E8E93]">
                                    {formatDuration(ev.elapsed_seconds)}
                                </span>
                                <span className="w-16 font-medium text-[#1D1D1F]">
                                    {ev.member_name}
                                </span>
                                <span
                                    className={cn(
                                        'font-mono text-[12px] font-semibold',
                                        ev.event_type === 'ac'
                                            ? 'text-[#248A3D]'
                                            : 'text-[#B25000]',
                                    )}
                                >
                                    {ev.event_type.toUpperCase()}
                                    {ev.problem_code
                                        ? ` · ${ev.problem_code}`
                                        : ''}
                                </span>
                                <span className="text-[#6E6E73]">
                                    {ev.label}
                                </span>
                            </div>
                        ))}
                    </div>
                </div>
            </main>
        </div>
    );
}
