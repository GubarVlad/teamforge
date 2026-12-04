import React, { useState } from 'react';
import { Head, Link } from '@inertiajs/react';
import { TopNav } from '@/components/teamforge/TopNav';
import { PillButton, StatCard } from '@/components/teamforge/Foundations';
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
    events = [],
}: {
    events?: TelemetryEvent[];
}) {
    const { t } = useLocale();
    const [ghostMode, setGhostMode] = useState(false);

    const ganttRows = [
        {
            name: 'Alex',
            color: 'bg-[#0071E3]',
            blocks: [
                { left: '0%', width: '10%', label: 'A · AC' },
                { left: '24%', width: '10%', label: 'D · AC' },
                { left: '54%', width: '10%', label: 'G · WA' },
                { left: '86%', width: '5%', label: '' },
            ],
        },
        {
            name: 'Elena',
            color: 'bg-[#5E5CE6]',
            blocks: [
                { left: '6%', width: '9%', label: 'B · AC' },
                { left: '34%', width: '9%', label: 'E · AC' },
                { left: '64%', width: '9%', label: 'H · AC' },
                { left: '91%', width: '4%', label: '' },
            ],
        },
        {
            name: 'Marcus',
            color: 'bg-[#636366]',
            blocks: [
                { left: '15%', width: '8%', label: 'C · AC' },
                { left: '43%', width: '9%', label: 'F · AC' },
                { left: '73%', width: '9%', label: 'I · WA' },
                { left: '95%', width: '5%', label: '' },
            ],
        },
    ];

    return (
        <div className="min-h-screen bg-[#F5F5F7] text-[#1D1D1F]">
            <Head title={t('Post-Contest Telemetry — TeamForge', 'Послематчевая телеметрия — TeamForge')} />
            <TopNav active="analytics" />

            <main className="mx-auto max-w-[1120px] px-4 py-8 sm:px-6">
                <div className="flex flex-wrap items-start justify-between gap-4">
                    <div>
                        <div className="text-[11px] font-semibold tracking-[0.06em] text-[#6E6E73] uppercase">
                            NORTH / {t('POST-CONTEST TELEMETRY', 'ПОСЛЕМАТЧЕВАЯ ТЕЛЕМЕТРИЯ')}
                        </div>
                        <h1 className="mt-1 text-[34px] font-semibold tracking-tight text-[#1D1D1F]">
                            {t('Every minute tells a story.', 'Каждая минута имеет значение.')}
                        </h1>
                        <p className="mt-1 text-[14px] text-[#6E6E73]">
                            ICPC Training #23 · {t('Completed Nov 28 · 5h round · 8 / 12 solved', 'Завершён 28 ноя · 5ч · 8 / 12 решено')}
                        </p>
                    </div>

                    <div className="flex flex-wrap items-center gap-2.5">
                        <PillButton
                            variant="soft"
                            onClick={() => setGhostMode((g) => !g)}
                            className="px-4 py-2 text-[12px]"
                        >
                            {ghostMode ? t('Hide Ghost Match', 'Скрыть Ghost Match') : t('Compare Ghost Match', 'Сравнить с Ghost Match')}
                        </PillButton>
                        <Link href="/analytics/advisor">
                            <PillButton variant="secondary" className="px-4 py-2 text-[12px]">
                                {t('Drill Advisor', 'Советник тренировок')}
                            </PillButton>
                        </Link>
                        <PillButton onClick={() => window.print()} className="px-4 py-2 text-[12px]">
                            {t('Export PDF', 'Экспорт PDF')}
                        </PillButton>
                    </div>
                </div>

                {ghostMode && (
                    <div className="mt-5 rounded-2xl border border-[#0071E3]/20 bg-[#E5F1FB] px-5 py-3 text-[13px] text-[#0071E3]">
                        <strong>Ghost Match Comparison:</strong>{' '}
                        {t(
                            'Your team reached 8 solves 14 minutes faster than the archive baseline, with 6 minutes less stall time.',
                            'Ваша команда решила 8 задач на 14 минут быстрее архивного соперника и сэкономила 6 минут на простоях.',
                        )}
                    </div>
                )}

                {/* 4 KPI Cards */}
                <div className="mt-7 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
                    <StatCard
                        label={t('Workstation utilization', 'Загрузка компьютера')}
                        value="92.4%"
                        subtitle={t('277m 12s of 300m in use', '277м 12с из 300м в работе')}
                        subtitleTone="green"
                    />
                    <StatCard
                        label={t('Total keyboard stall', 'Простой клавиатуры')}
                        value="22:48"
                        subtitle={t('3 windows · target < 15 min', '3 окна · цель < 15 мин')}
                        subtitleTone="amber"
                    />
                    <StatCard
                        label={t('First accepted solution', 'Первый AC')}
                        value="08:12"
                        subtitle="Alex · Problem A"
                    />
                    <StatCard
                        label={t('Overdue penalty', 'Штраф за перерасход')}
                        value="12 min"
                        subtitle="Alex 4m · Marcus 8m"
                        subtitleTone="amber"
                    />
                </div>

                {/* Gantt Timeline Card */}
                <div className="mt-6 rounded-[24px] border border-[#E5E5EA] bg-white p-6 sm:p-7">
                    <div className="flex flex-wrap items-center justify-between gap-3">
                        <h2 className="text-[20px] font-semibold text-[#1D1D1F]">
                            {t('One machine. The whole round.', 'Один компьютер. Весь раунд.')}
                        </h2>
                        <span className="font-mono text-[12px] font-medium text-[#0071E3]">
                            {t('Full round · 00:00–05:00', 'Весь раунд · 00:00–05:00')}
                        </span>
                    </div>

                    {/* Time Axis */}
                    <div className="mt-5 grid grid-cols-12 items-center text-[11px] text-[#8E8E93]">
                        <div className="col-span-2 font-semibold uppercase">{t('ELAPSED', 'ВРЕМЯ')}</div>
                        <div className="col-span-10 flex justify-between font-mono">
                            <span>00:00</span>
                            <span>01:00</span>
                            <span>02:00</span>
                            <span>03:00</span>
                            <span>04:00</span>
                            <span>05:00</span>
                        </div>
                    </div>

                    {/* Gantt Rows */}
                    <div className="mt-3 space-y-3">
                        {ganttRows.map((row) => (
                            <div key={row.name} className="grid grid-cols-12 items-center gap-2">
                                <div className="col-span-2 text-[13px] font-medium text-[#1D1D1F]">
                                    {row.name}
                                </div>
                                <div className="relative col-span-10 h-9 rounded-xl bg-[#F5F5F7]">
                                    {row.blocks.map((b, i) => (
                                        <div
                                            key={i}
                                            style={{ left: b.left, width: b.width }}
                                            className={cn(
                                                'absolute top-1 bottom-1 flex items-center justify-center rounded-lg font-mono text-[10px] font-medium text-white',
                                                row.color,
                                            )}
                                        >
                                            {b.label}
                                        </div>
                                    ))}
                                </div>
                            </div>
                        ))}

                        {/* Stalls Row */}
                        <div className="grid grid-cols-12 items-center gap-2 pt-1">
                            <div className="col-span-2 text-[10px] font-semibold tracking-wider text-[#B25000] uppercase">
                                {t('STALLS', 'ПРОСТОИ')}
                            </div>
                            <div className="relative col-span-10 h-5">
                                {['21%', '51%', '83%'].map((left) => (
                                    <div
                                        key={left}
                                        style={{ left, width: '2.5%' }}
                                        className="absolute top-0 bottom-0 rounded bg-[#FF9500]"
                                    />
                                ))}
                            </div>
                        </div>
                    </div>

                    <div className="mt-5 flex flex-wrap items-center justify-between gap-2 text-[11px] text-[#6E6E73]">
                        <div className="flex items-center gap-4">
                            <span>● Alex</span>
                            <span>● Elena</span>
                            <span>● Marcus</span>
                        </div>
                        <div className="flex items-center gap-4 font-mono">
                            <span>AC Accepted</span>
                            <span>WA Wrong answer</span>
                            <span>— Stall</span>
                        </div>
                    </div>

                    <div className="mt-4 flex flex-wrap items-center justify-between gap-2 rounded-2xl bg-[#FFF5E5] px-4 py-3 text-[12px] text-[#B25000]">
                        <strong>{t('Longest bottleneck · 01:03–01:11', 'Главный простой · 01:03–01:11')}</strong>
                        <span>
                            {t(
                                'No ready solution at hand-off. Queue emptied for 8 minutes.',
                                'Не было готового решения при передаче. Очередь пустовала 8 минут.',
                            )}
                        </span>
                    </div>
                </div>

                {/* 3 Coaching Cards */}
                <div className="mt-6 grid gap-4 md:grid-cols-3">
                    <div className="rounded-[22px] border border-[#E5E5EA] bg-white p-6">
                        <div className="text-[10px] font-semibold tracking-[0.06em] text-[#8E8E93] uppercase">
                            01 / {t('COORDINATION', 'КООРДИНАЦИЯ')}
                        </div>
                        <h3 className="mt-2 text-[18px] font-semibold text-[#1D1D1F]">
                            {t('Prepare the next slot.', 'Готовьте следующий слот.')}
                        </h3>
                        <p className="mt-2 text-[13px] text-[#6E6E73]">
                            {t(
                                'The first stall came after Problem C. Mark "Ready to Code" before requesting the keyboard.',
                                'Первый простой возник после задачи C. Отмечайте «Готов к коду» заранее.',
                            )}
                        </p>
                    </div>
                    <div className="rounded-[22px] border border-[#E5E5EA] bg-white p-6">
                        <div className="text-[10px] font-semibold tracking-[0.06em] text-[#8E8E93] uppercase">
                            02 / {t('ATTRIBUTION', 'АТРИБУЦИЯ')}
                        </div>
                        <h3 className="mt-2 text-[18px] font-semibold text-[#1D1D1F]">
                            {t('Make overruns visible.', 'Контролируйте перерасход.')}
                        </h3>
                        <p className="mt-2 text-[13px] text-[#6E6E73]">
                            {t(
                                'Alex: 4 overdue minutes. Marcus: 8. Keep penalty attribution separate from problem difficulty.',
                                'Alex: 4 мин перерасхода. Marcus: 8 мин. Отделяйте тайм-менеджмент от сложности задач.',
                            )}
                        </p>
                    </div>
                    <div className="rounded-[22px] border border-[#E5E5EA] bg-white p-6">
                        <div className="text-[10px] font-semibold tracking-[0.06em] text-[#8E8E93] uppercase">
                            03 / {t('NEXT ROUND', 'СЛЕДУЮЩИЙ РАУНД')}
                        </div>
                        <h3 className="mt-2 text-[18px] font-semibold text-[#1D1D1F]">
                            {t('Target the hand-off.', 'Ускорьте передачу ПК.')}
                        </h3>
                        <p className="mt-2 text-[13px] text-[#6E6E73]">
                            {t(
                                'Bring total stall below 15 minutes. Keep utilization above 90% without rushing paper work.',
                                'Снизьте суммарный простой ниже 15 минут, сохраняя загрузку выше 90%.',
                            )}
                        </p>
                    </div>
                </div>

                {/* Moments that mattered */}
                <div className="mt-6 rounded-[24px] border border-[#E5E5EA] bg-white p-6">
                    <div className="flex items-center justify-between">
                        <h2 className="text-[18px] font-semibold text-[#1D1D1F]">
                            {t('Moments that mattered', 'Ключевые моменты')}
                        </h2>
                        <Link href="/analytics/advisor" className="text-[12px] font-medium text-[#0071E3] hover:underline">
                            {t('Open Drill Advisor', 'Открыть советник')}
                        </Link>
                    </div>

                    <div className="mt-4 divide-y divide-[#F0F0F3]">
                        {events.slice(0, 6).map((ev) => (
                            <div key={ev.id} className="flex flex-wrap items-center gap-4 py-3 text-[13px]">
                                <span className="font-mono text-[12px] text-[#8E8E93]">
                                    {formatDuration(ev.elapsed_seconds)}
                                </span>
                                <span className="w-16 font-medium text-[#1D1D1F]">{ev.member_name}</span>
                                <span
                                    className={cn(
                                        'font-mono text-[12px] font-semibold',
                                        ev.event_type === 'ac'
                                            ? 'text-[#248A3D]'
                                            : 'text-[#B25000]',
                                    )}
                                >
                                    {ev.event_type.toUpperCase()}
                                    {ev.problem_code ? ` · ${ev.problem_code}` : ''}
                                </span>
                                <span className="text-[#6E6E73]">{ev.label}</span>
                            </div>
                        ))}
                    </div>
                </div>
            </main>
        </div>
    );
}
