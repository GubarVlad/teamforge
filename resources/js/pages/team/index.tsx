import React, { useState } from 'react';
import { Head, Link } from '@inertiajs/react';
import { TopNav } from '@/components/teamforge/TopNav';
import { PillButton, StatCard } from '@/components/teamforge/Foundations';
import { useLocale } from '@/lib/i18n';

interface TeamMember {
    id: number;
    name: string;
    handle: string;
    role: string;
    solved_count: number;
    avg_slot: string;
    overdue_count: number;
    dp_acc: number;
    graphs_acc: number;
    ds_acc: number;
    math_acc: number;
}

interface Team {
    id: number;
    name: string;
    tag: string;
    practice_rating: number;
    solve_rate: number;
    avg_penalty_minutes: number;
    workstation_balance: number;
    members: TeamMember[];
}

export default function TeamIndex({
    team,
    teams = [],
}: {
    team?: Team | null;
    teams?: Team[];
}) {
    const { t } = useLocale();
    const [period, setPeriod] = useState<'90d' | '30d'>('90d');
    const [contestFilter, setContestFilter] = useState<'all' | 'ghost'>('all');
    const [selectedRound, setSelectedRound] = useState('ICPC Training #24');

    const activeTeam = team ?? teams[0];
    const members = activeTeam?.members ?? [];

    return (
        <div className="min-h-screen bg-[#F5F5F7] text-[#1D1D1F]">
            <Head title={t('Team & Rating — TeamForge', 'Команда и рейтинг — TeamForge')} />
            <TopNav active="team" />

            <main className="mx-auto max-w-[1120px] px-4 py-8 sm:px-6">
                <div className="flex flex-wrap items-start justify-between gap-4">
                    <div>
                        <div className="text-[11px] font-semibold tracking-[0.06em] text-[#6E6E73] uppercase">
                            {activeTeam?.tag ?? 'NORTH'} / {t('TEAM & RATING', 'КОМАНДА И РЕЙТИНГ')}
                        </div>
                        <h1 className="mt-1 text-[34px] font-semibold tracking-tight text-[#1D1D1F]">
                            {t('Progress you earn together.', 'Прогресс, который вы зарабатываете вместе.')}
                        </h1>
                        <p className="mt-1 text-[14px] text-[#6E6E73]">
                            {t(
                                'Your team practice rating. Your official Codeforces rating stays untouched.',
                                'Командный тренировочный рейтинг. Ваш официальный рейтинг Codeforces не меняется.',
                            )}
                        </p>
                    </div>

                    <div className="flex flex-wrap items-center gap-2.5">
                        <select
                            value={period}
                            onChange={(e) => setPeriod(e.target.value as '90d' | '30d')}
                            className="cursor-pointer rounded-full bg-[#E5F1FB] px-4 py-2 text-[12px] font-medium text-[#0071E3] outline-none"
                        >
                            <option value="90d">{t('Last 90 days', 'За 90 дней')}</option>
                            <option value="30d">{t('Last 30 days', 'За 30 дней')}</option>
                        </select>
                        <select
                            value={contestFilter}
                            onChange={(e) => setContestFilter(e.target.value as 'all' | 'ghost')}
                            className="cursor-pointer rounded-full bg-[#E5F1FB] px-4 py-2 text-[12px] font-medium text-[#0071E3] outline-none"
                        >
                            <option value="all">{t('All contests', 'Все раунды')}</option>
                            <option value="ghost">Ghost Match</option>
                        </select>
                        <Link href="/team/create">
                            <PillButton variant="primary" className="px-4 py-2 text-[12px]">
                                {t('Create / Manage Team', 'Создать команду')}
                            </PillButton>
                        </Link>
                    </div>
                </div>

                {/* 4 KPI Stat Cards */}
                <div className="mt-8 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
                    <StatCard
                        label={t('Team practice rating', 'Командный рейтинг')}
                        value={period === '90d' ? (activeTeam?.practice_rating ?? 1640) : 1612}
                        subtitle={t('+48 · latest round', '+48 · последний раунд')}
                        subtitleTone="green"
                    />
                    <StatCard
                        label={t('Practice solve rate', 'Процент решений')}
                        value={`${activeTeam?.solve_rate ?? 72}%`}
                        subtitle={t('86 / 120 attempted problems', '86 / 120 открытых задач')}
                    />
                    <StatCard
                        label={t('Avg. penalty / round', 'Ср. штраф / раунд')}
                        value={`${activeTeam?.avg_penalty_minutes ?? 38} min`}
                        subtitle={t('−12 min vs. previous period', '−12 мин к прошлому периоду')}
                        subtitleTone="green"
                    />
                    <StatCard
                        label={t('Workstation balance', 'Баланс клавиатуры')}
                        value={`${activeTeam?.workstation_balance ?? 94} / 100`}
                        subtitle="34% Alex · 33% Elena · 33% Marcus"
                    />
                </div>

                {/* SVG Rating Curve Card */}
                <div className="mt-6 rounded-[24px] border border-[#E5E5EA] bg-white p-6 sm:p-7">
                    <div className="flex flex-wrap items-start justify-between gap-4">
                        <div>
                            <h2 className="text-[20px] font-semibold text-[#1D1D1F]">
                                {t('A stronger team, round after round.', 'Сильнее от раунда к раунду.')}
                            </h2>
                            <p className="mt-0.5 text-[12px] text-[#6E6E73]">
                                {t(
                                    'Team Practice Rating · not official Codeforces rating',
                                    'Командный рейтинг практики · не официальный рейтинг Codeforces',
                                )}
                            </p>
                        </div>
                        <div className="flex items-center gap-4 text-[12px] text-[#6E6E73]">
                            <span className="flex items-center gap-1.5">
                                <span className="size-2 rounded-full bg-[#6E6E73]" />
                                {t('Practice', 'Тренировка')}
                            </span>
                            <span className="flex items-center gap-1.5">
                                <span className="size-2 rotate-45 border border-[#6E6E73]" />
                                Ghost Match
                            </span>
                        </div>
                    </div>

                    <div className="mt-6 overflow-x-auto">
                        <svg viewBox="0 0 920 220" className="h-[220px] w-full min-w-[600px]">
                            <defs>
                                <linearGradient id="ratingArea" x1="0" y1="0" x2="0" y2="1">
                                    <stop offset="0%" stopColor="#0071E3" stopOpacity="0.16" />
                                    <stop offset="100%" stopColor="#0071E3" stopOpacity="0.01" />
                                </linearGradient>
                            </defs>
                            {/* Horizontal grid lines */}
                            {[40, 100, 160].map((y, idx) => (
                                <g key={y}>
                                    <line x1="50" y1={y} x2="900" y2={y} stroke="#E5E5EA" strokeWidth="1" />
                                    <text x="10" y={y + 4} fill="#8E8E93" fontSize="11" fontFamily="Roboto Mono">
                                        {1800 - idx * 200}
                                    </text>
                                </g>
                            ))}

                            {/* Area fill */}
                            <path
                                d="M 60 150 C 130 130, 180 145, 250 110 C 320 75, 390 120, 460 90 C 530 60, 610 95, 690 70 C 760 50, 830 75, 895 45 L 895 190 L 60 190 Z"
                                fill="url(#ratingArea)"
                            />
                            {/* Rating Curve */}
                            <path
                                d="M 60 150 C 130 130, 180 145, 250 110 C 320 75, 390 120, 460 90 C 530 60, 610 95, 690 70 C 760 50, 830 75, 895 45"
                                fill="none"
                                stroke="#0071E3"
                                strokeWidth="3"
                                strokeLinecap="round"
                            />
                            {/* Data points */}
                            <circle cx="250" cy="110" r="5" fill="#0071E3" stroke="#fff" strokeWidth="2" />
                            <circle cx="570" cy="78" r="5" fill="#0071E3" stroke="#fff" strokeWidth="2" />
                            <circle cx="895" cy="45" r="5" fill="#0071E3" stroke="#fff" strokeWidth="2" />

                            {/* X-Axis Dates */}
                            {['Sep 08', 'Sep 22', 'Oct 06', 'Oct 20', 'Nov 03', 'Nov 17', 'Dec 01'].map(
                                (label, i) => (
                                    <text
                                        key={label}
                                        x={60 + i * 130}
                                        y="210"
                                        fill="#8E8E93"
                                        fontSize="11"
                                        fontFamily="Roboto Mono"
                                    >
                                        {label}
                                    </text>
                                ),
                            )}
                        </svg>
                    </div>

                    <div className="mt-4 flex flex-wrap items-center justify-between gap-2 rounded-xl bg-[#F5F5F7] px-4 py-2.5 text-[12px]">
                        <span className="text-[#6E6E73]">
                            {t(
                                'Practice rating reflects TeamForge rounds and Ghost Matches only.',
                                'Тренировочный рейтинг учитывает только раунды TeamForge и Ghost Match.',
                            )}
                        </span>
                        <span className="font-mono font-medium text-[#248A3D]">
                            {t('Latest', 'Текущий')} {activeTeam?.practice_rating ?? 1640} +48
                        </span>
                    </div>
                </div>

                {/* Teammate Breakdown Table */}
                <div className="mt-6 rounded-[24px] border border-[#E5E5EA] bg-white p-6 sm:p-7">
                    <div className="flex flex-wrap items-center justify-between gap-4">
                        <h2 className="text-[20px] font-semibold text-[#1D1D1F]">
                            {t('Everyone brings an edge.', 'Вклад каждого участника.')}
                        </h2>
                        <select
                            value={selectedRound}
                            onChange={(e) => setSelectedRound(e.target.value)}
                            className="cursor-pointer text-[13px] font-medium text-[#0071E3] outline-none"
                        >
                            <option>ICPC Training #24</option>
                            <option>ICPC Training #23</option>
                        </select>
                    </div>

                    <div className="mt-4 overflow-x-auto">
                        <table className="w-full min-w-[680px] text-left text-[13px]">
                            <thead>
                                <tr className="rounded-xl bg-[#F5F5F7] text-[11px] font-semibold text-[#6E6E73]">
                                    <th className="rounded-l-xl px-4 py-2.5">{t('Teammate', 'Участник')}</th>
                                    <th className="px-4 py-2.5">{t('Solved', 'Решено')}</th>
                                    <th className="px-4 py-2.5">{t('Avg. slot', 'Ср. слот')}</th>
                                    <th className="px-4 py-2.5">{t('Overdue', 'Просрочки')}</th>
                                    <th className="px-4 py-2.5">DP</th>
                                    <th className="px-4 py-2.5">{t('Graphs', 'Графы')}</th>
                                    <th className="px-4 py-2.5">{t('Data structures', 'Структуры данных')}</th>
                                    <th className="rounded-r-xl px-4 py-2.5">{t('Math', 'Математика')}</th>
                                </tr>
                            </thead>
                            <tbody className="divide-y divide-[#F0F0F3]">
                                {members.map((m) => (
                                    <tr key={m.id} className="hover:bg-[#FAFAFC]">
                                        <td className="px-4 py-4 font-medium text-[#1D1D1F]">{m.name}</td>
                                        <td className="px-4 py-4 font-mono">{m.solved_count}</td>
                                        <td className="px-4 py-4 font-mono">{m.avg_slot}</td>
                                        <td className="px-4 py-4 font-mono">{m.overdue_count}</td>
                                        <td className="px-4 py-4 font-mono">{m.dp_acc}%</td>
                                        <td className="px-4 py-4 font-mono">{m.graphs_acc}%</td>
                                        <td className="px-4 py-4 font-mono">{m.ds_acc}%</td>
                                        <td className="px-4 py-4 font-mono">{m.math_acc}%</td>
                                    </tr>
                                ))}
                            </tbody>
                        </table>
                    </div>

                    <div className="mt-5 flex flex-wrap items-center justify-between gap-3">
                        <span className="text-[11px] text-[#8E8E93]">
                            {t(
                                'Topic accuracy = accepted / attempted. Overdue counts are for the selected round.',
                                'Точность по темам = AC / попытки. Просрочки указаны за выбранный раунд.',
                            )}
                        </span>
                        <Link href="/analytics/advisor">
                            <PillButton variant="soft" className="px-4 py-2 text-[12px]">
                                {t('View problem breakdown', 'Разбор слабых мест')}
                            </PillButton>
                        </Link>
                    </div>
                </div>
            </main>
        </div>
    );
}
