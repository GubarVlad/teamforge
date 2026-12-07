import React, { useState } from 'react';
import { Head, Link, router, useForm, usePage } from '@inertiajs/react';
import { Copy, Plus, Trash2, UserPlus } from 'lucide-react';
import { TopNav } from '@/components/teamforge/TopNav';
import { PillButton, StatCard } from '@/components/teamforge/Foundations';
import { useLocale } from '@/lib/i18n';
import { cn } from '@/lib/utils';

interface TeamMember {
    id: number;
    user_id?: number | null;
    name: string;
    handle: string;
    role: string;
    status: string;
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
    owner_id?: number | null;
    name: string;
    tag: string;
    invite_code: string;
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
    const { auth, flash, errors } = usePage<{
        auth: { user?: { id: number } | null };
        flash?: { success?: string };
        errors?: Record<string, string>;
    }>().props;

    const [period, setPeriod] = useState<'90d' | '30d'>('90d');
    const [copied, setCopied] = useState(false);

    const joinForm = useForm({ invite_code: '' });
    const inviteForm = useForm({
        name: '',
        handle: '',
        role: 'Competitor',
    });

    const activeTeam = team ?? teams[0] ?? null;
    const members = activeTeam?.members ?? [];

    const handleJoin = (e: React.FormEvent) => {
        e.preventDefault();
        joinForm.post('/team/join', {
            preserveScroll: true,
            onSuccess: () => joinForm.reset(),
        });
    };

    const handleInvite = (e: React.FormEvent) => {
        e.preventDefault();
        if (!activeTeam) return;
        inviteForm.post(`/team/${activeTeam.id}/members`, {
            preserveScroll: true,
            onSuccess: () => inviteForm.reset(),
        });
    };

    const copyInvite = () => {
        if (!activeTeam) return;
        const url = `${window.location.origin}/join/${activeTeam.invite_code}`;
        navigator.clipboard?.writeText(url);
        setCopied(true);
        setTimeout(() => setCopied(false), 2000);
    };

    return (
        <div className="min-h-screen bg-[#F5F5F7] text-[#1D1D1F]">
            <Head title={t('Team & Rating — TeamForge', 'Команда и рейтинг — TeamForge')} />
            <TopNav active="team" />

            <main className="mx-auto max-w-[1120px] px-4 py-8 sm:px-6">
                {flash?.success && (
                    <div className="mb-5 rounded-2xl border border-[#248A3D]/20 bg-[#E8F6EC] px-4 py-2.5 text-[13px] font-medium text-[#248A3D]">
                        {flash.success}
                    </div>
                )}
                {errors?.invite_code && (
                    <div className="mb-5 rounded-2xl border border-[#D70015]/20 bg-[#FFECEE] px-4 py-2.5 text-[13px] font-medium text-[#D70015]">
                        {errors.invite_code}
                    </div>
                )}

                {/* Empty State for New Users with No Team */}
                {!activeTeam ? (
                    <div className="mx-auto max-w-[760px] py-8">
                        <div className="text-[11px] font-semibold tracking-[0.06em] text-[#6E6E73] uppercase">
                            {t('TEAM WORKSPACE / ONBOARDING', 'КОМАНДНАЯ ЗОНА / НАЧАЛО РАБОТЫ')}
                        </div>
                        <h1 className="mt-2 text-[36px] font-semibold tracking-tight text-[#1D1D1F]">
                            {t('Join a squad or start your own.', 'Вступите в команду или создайте свою.')}
                        </h1>
                        <p className="mt-2 text-[15px] text-[#6E6E73]">
                            {t(
                                'You are not a member of any team yet. Create a new ICPC squad or enter an invite code from your captain.',
                                'Вы пока не состоите ни в одной команде. Создайте новую команду или введите инвайт-код от капитана.',
                            )}
                        </p>

                        <div className="mt-8 grid gap-6 md:grid-cols-2">
                            <div className="flex flex-col justify-between rounded-[24px] border border-[#E5E5EA] bg-white p-7">
                                <div>
                                    <div className="text-[12px] font-semibold text-[#0071E3]">
                                        {t('OPTION 01', 'ВАРИАНТ 01')}
                                    </div>
                                    <h2 className="mt-2 text-[22px] font-semibold">
                                        {t('Create a new team', 'Создать команду')}
                                    </h2>
                                    <p className="mt-2 text-[13px] text-[#6E6E73]">
                                        {t(
                                            'Configure your tag, queue strategy, slot duration and invite teammates.',
                                            'Настройте тег, стратегию очереди, длительность слота и пригласите участников.',
                                        )}
                                    </p>
                                </div>
                                <div className="mt-6">
                                    <Link href="/team/create">
                                        <PillButton className="w-full">
                                            <Plus className="size-4" />
                                            {t('Create team', 'Создать команду')}
                                        </PillButton>
                                    </Link>
                                </div>
                            </div>

                            <form
                                onSubmit={handleJoin}
                                className="flex flex-col justify-between rounded-[24px] border border-[#E5E5EA] bg-white p-7"
                            >
                                <div>
                                    <div className="text-[12px] font-semibold text-[#248A3D]">
                                        {t('OPTION 02', 'ВАРИАНТ 02')}
                                    </div>
                                    <h2 className="mt-2 text-[22px] font-semibold">
                                        {t('Join by invite code', 'Вступить по инвайт-коду')}
                                    </h2>
                                    <p className="mt-2 text-[13px] text-[#6E6E73]">
                                        {t(
                                            'Paste a team code (for example TF-NORTH-2026) or invite link.',
                                            'Вставьте код команды (например, TF-NORTH-2026) или ссылку-приглашение.',
                                        )}
                                    </p>
                                    <input
                                        type="text"
                                        required
                                        placeholder="TF-NORTH-2026"
                                        value={joinForm.data.invite_code}
                                        onChange={(e) => joinForm.setData('invite_code', e.target.value)}
                                        className="mt-4 w-full rounded-xl bg-[#F5F5F7] px-3.5 py-2.5 font-mono text-[14px] uppercase outline-none focus:ring-2 focus:ring-[#0071E3]/30"
                                    />
                                </div>
                                <div className="mt-6">
                                    <PillButton
                                        type="submit"
                                        variant="soft"
                                        disabled={joinForm.processing}
                                        className="w-full"
                                    >
                                        {t('Join team', 'Присоединиться')}
                                    </PillButton>
                                </div>
                            </form>
                        </div>
                    </div>
                ) : (
                    <>
                        {/* Team Switcher + Actions Header */}
                        <div className="flex flex-wrap items-start justify-between gap-4">
                            <div>
                                <div className="text-[11px] font-semibold tracking-[0.06em] text-[#6E6E73] uppercase">
                                    {activeTeam.tag} / {t('TEAM & RATING', 'КОМАНДА И РЕЙТИНГ')}
                                </div>
                                <h1 className="mt-1 text-[34px] font-semibold tracking-tight text-[#1D1D1F]">
                                    {activeTeam.name}
                                </h1>
                                <p className="mt-1 text-[14px] text-[#6E6E73]">
                                    {t(
                                        'Your team practice rating. Your official Codeforces rating stays untouched.',
                                        'Командный тренировочный рейтинг. Официальный рейтинг Codeforces не меняется.',
                                    )}
                                </p>
                            </div>

                            <div className="flex flex-wrap items-center gap-2.5">
                                <Link href={`/rooms/create?team=${activeTeam.id}`}>
                                    <PillButton variant="soft" className="px-4 py-2 text-[12px]">
                                        {t('New practice room', 'Создать комнату')}
                                    </PillButton>
                                </Link>
                                <Link href="/team/create">
                                    <PillButton variant="primary" className="px-4 py-2 text-[12px]">
                                        <Plus className="size-3.5" />
                                        {t('Create team', 'Создать команду')}
                                    </PillButton>
                                </Link>
                            </div>
                        </div>

                        {/* Team Switcher & Join by Code Bar */}
                        <div className="mt-5 flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-[#E5E5EA] bg-white px-4 py-3">
                            <div className="flex flex-wrap items-center gap-2">
                                <span className="text-[12px] font-medium text-[#6E6E73]">
                                    {t('Your teams:', 'Ваши команды:')}
                                </span>
                                {teams.map((tm) => (
                                    <Link
                                        key={tm.id}
                                        href={`/team?team=${tm.id}`}
                                        className={cn(
                                            'rounded-full px-3.5 py-1 text-[12px] font-semibold transition-all',
                                            tm.id === activeTeam.id
                                                ? 'bg-[#0071E3] text-white'
                                                : 'bg-[#F5F5F7] text-[#1D1D1F] hover:bg-[#EAEAEF]',
                                        )}
                                    >
                                        {tm.tag} · {tm.name}
                                    </Link>
                                ))}
                            </div>

                            <form onSubmit={handleJoin} className="flex items-center gap-2">
                                <input
                                    type="text"
                                    placeholder={t('Invite code...', 'Инвайт-код...')}
                                    value={joinForm.data.invite_code}
                                    onChange={(e) => joinForm.setData('invite_code', e.target.value)}
                                    className="w-40 rounded-full bg-[#F5F5F7] px-3.5 py-1.5 font-mono text-[12px] uppercase outline-none"
                                />
                                <button
                                    type="submit"
                                    disabled={joinForm.processing}
                                    className="cursor-pointer rounded-full bg-[#E5F1FB] px-3.5 py-1.5 text-[12px] font-medium text-[#0071E3] hover:bg-[#D5E9FA]"
                                >
                                    {t('Join', 'Вступить')}
                                </button>
                            </form>
                        </div>

                        {/* 4 KPI Stat Cards */}
                        <div className="mt-6 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
                            <StatCard
                                label={t('Team practice rating', 'Командный рейтинг')}
                                value={period === '90d' ? activeTeam.practice_rating : activeTeam.practice_rating - 28}
                                subtitle={t('+48 · latest round', '+48 · последний раунд')}
                                subtitleTone="green"
                            />
                            <StatCard
                                label={t('Practice solve rate', 'Процент решений')}
                                value={`${activeTeam.solve_rate}%`}
                                subtitle={t('Team mirror accuracy', 'Точность в зеркале')}
                            />
                            <StatCard
                                label={t('Avg. penalty / round', 'Ср. штраф / раунд')}
                                value={`${activeTeam.avg_penalty_minutes} min`}
                                subtitle={t('−12 min vs. previous period', '−12 мин к прошлому периоду')}
                                subtitleTone="green"
                            />
                            <StatCard
                                label={t('Workstation balance', 'Баланс клавиатуры')}
                                value={`${activeTeam.workstation_balance} / 100`}
                                subtitle={`${members.length} ${t('members in roster', 'участников в составе')}`}
                            />
                        </div>

                        {/* Roster & Invitations Management Card */}
                        <div className="mt-6 rounded-[24px] border border-[#E5E5EA] bg-white p-6 sm:p-7">
                            <div className="flex flex-wrap items-center justify-between gap-4">
                                <div>
                                    <h2 className="text-[20px] font-semibold text-[#1D1D1F]">
                                        {t('Roster & invitations', 'Состав и приглашения')}
                                    </h2>
                                    <p className="mt-0.5 text-[12px] text-[#6E6E73]">
                                        {t('Invite code:', 'Код приглашения:')}{' '}
                                        <span className="font-mono font-semibold text-[#1D1D1F]">
                                            {activeTeam.invite_code}
                                        </span>
                                    </p>
                                </div>
                                <PillButton variant="soft" onClick={copyInvite} className="px-4 py-2 text-[12px]">
                                    <Copy className="size-3.5" />
                                    {copied ? t('Link copied!', 'Ссылка скопирована!') : t('Copy invite link', 'Скопировать ссылку')}
                                </PillButton>
                            </div>

                            {/* Invite Member Form */}
                            <form
                                onSubmit={handleInvite}
                                className="mt-5 grid gap-3 rounded-2xl bg-[#F5F5F7] p-4 sm:grid-cols-12"
                            >
                                <input
                                    type="text"
                                    required
                                    placeholder={t('Full name', 'Имя и фамилия')}
                                    value={inviteForm.data.name}
                                    onChange={(e) => inviteForm.setData('name', e.target.value)}
                                    className="rounded-xl bg-white px-3.5 py-2 text-[13px] outline-none sm:col-span-4"
                                />
                                <input
                                    type="text"
                                    required
                                    placeholder={t('Codeforces handle or email', 'Codeforces хендл или email')}
                                    value={inviteForm.data.handle}
                                    onChange={(e) => inviteForm.setData('handle', e.target.value)}
                                    className="rounded-xl bg-white px-3.5 py-2 font-mono text-[13px] outline-none sm:col-span-4"
                                />
                                <select
                                    value={inviteForm.data.role}
                                    onChange={(e) => inviteForm.setData('role', e.target.value)}
                                    className="rounded-xl bg-white px-3 py-2 text-[13px] outline-none sm:col-span-2"
                                >
                                    <option value="Competitor">Competitor</option>
                                    <option value="Team lead">Team lead</option>
                                </select>
                                <PillButton
                                    type="submit"
                                    disabled={inviteForm.processing}
                                    className="px-4 py-2 text-[12px] sm:col-span-2"
                                >
                                    <UserPlus className="size-3.5" />
                                    {t('Invite', 'Пригласить')}
                                </PillButton>
                            </form>
                            {errors?.handle && (
                                <p className="mt-2 text-[12px] text-[#D70015]">{errors.handle}</p>
                            )}

                            {/* Roster Table */}
                            <div className="mt-5 overflow-x-auto">
                                <table className="w-full min-w-[680px] text-left text-[13px]">
                                    <thead>
                                        <tr className="bg-[#F5F5F7] text-[11px] font-semibold text-[#6E6E73]">
                                            <th className="rounded-l-xl px-4 py-2.5">{t('Teammate', 'Участник')}</th>
                                            <th className="px-4 py-2.5">Handle</th>
                                            <th className="px-4 py-2.5">{t('Role', 'Роль')}</th>
                                            <th className="px-4 py-2.5">{t('Status', 'Статус')}</th>
                                            <th className="px-4 py-2.5">{t('Solved', 'Решено')}</th>
                                            <th className="px-4 py-2.5">DP / Graphs</th>
                                            <th className="rounded-r-xl px-4 py-2.5" />
                                        </tr>
                                    </thead>
                                    <tbody className="divide-y divide-[#F0F0F3]">
                                        {members.map((m) => (
                                            <tr key={m.id} className="hover:bg-[#FAFAFC]">
                                                <td className="px-4 py-3.5 font-medium text-[#1D1D1F]">{m.name}</td>
                                                <td className="px-4 py-3.5 font-mono text-[12px] text-[#6E6E73]">
                                                    {m.handle}
                                                </td>
                                                <td className="px-4 py-3.5 text-[#6E6E73]">{m.role}</td>
                                                <td className="px-4 py-3.5">
                                                    <span
                                                        className={
                                                            m.status === 'Joined'
                                                                ? 'font-medium text-[#248A3D]'
                                                                : 'font-medium text-[#B25000]'
                                                        }
                                                    >
                                                        {m.status === 'Joined'
                                                            ? t('Joined', 'В команде')
                                                            : t('Invite sent', 'Приглашён')}
                                                    </span>
                                                </td>
                                                <td className="px-4 py-3.5 font-mono">{m.solved_count}</td>
                                                <td className="px-4 py-3.5 font-mono text-[#6E6E73]">
                                                    {m.dp_acc}% / {m.graphs_acc}%
                                                </td>
                                                <td className="px-4 py-3.5 text-right">
                                                    {activeTeam.owner_id === auth?.user?.id &&
                                                        m.user_id !== activeTeam.owner_id && (
                                                            <button
                                                                type="button"
                                                                onClick={() =>
                                                                    router.delete(
                                                                        `/team/${activeTeam.id}/members/${m.id}`,
                                                                        { preserveScroll: true },
                                                                    )
                                                                }
                                                                className="cursor-pointer text-[#8E8E93] hover:text-[#D70015]"
                                                            >
                                                                <Trash2 className="size-4" />
                                                            </button>
                                                        )}
                                                </td>
                                            </tr>
                                        ))}
                                    </tbody>
                                </table>
                            </div>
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
                                <select
                                    value={period}
                                    onChange={(e) => setPeriod(e.target.value as '90d' | '30d')}
                                    className="cursor-pointer rounded-full bg-[#E5F1FB] px-4 py-1.5 text-[12px] font-medium text-[#0071E3] outline-none"
                                >
                                    <option value="90d">{t('Last 90 days', 'За 90 дней')}</option>
                                    <option value="30d">{t('Last 30 days', 'За 30 дней')}</option>
                                </select>
                            </div>

                            <div className="mt-5 overflow-x-auto">
                                <svg viewBox="0 0 920 200" className="h-[200px] w-full min-w-[600px]">
                                    <defs>
                                        <linearGradient id="ratingArea" x1="0" y1="0" x2="0" y2="1">
                                            <stop offset="0%" stopColor="#0071E3" stopOpacity="0.16" />
                                            <stop offset="100%" stopColor="#0071E3" stopOpacity="0.01" />
                                        </linearGradient>
                                    </defs>
                                    {[35, 95, 155].map((y, idx) => (
                                        <g key={y}>
                                            <line x1="50" y1={y} x2="900" y2={y} stroke="#E5E5EA" strokeWidth="1" />
                                            <text x="10" y={y + 4} fill="#8E8E93" fontSize="11" fontFamily="Roboto Mono">
                                                {1800 - idx * 200}
                                            </text>
                                        </g>
                                    ))}
                                    <path
                                        d="M 60 145 C 130 125, 180 140, 250 105 C 320 70, 390 115, 460 85 C 530 55, 610 90, 690 65 C 760 45, 830 70, 895 40 L 895 175 L 60 175 Z"
                                        fill="url(#ratingArea)"
                                    />
                                    <path
                                        d="M 60 145 C 130 125, 180 140, 250 105 C 320 70, 390 115, 460 85 C 530 55, 610 90, 690 65 C 760 45, 830 70, 895 40"
                                        fill="none"
                                        stroke="#0071E3"
                                        strokeWidth="3"
                                        strokeLinecap="round"
                                    />
                                    <circle cx="250" cy="105" r="5" fill="#0071E3" stroke="#fff" strokeWidth="2" />
                                    <circle cx="570" cy="73" r="5" fill="#0071E3" stroke="#fff" strokeWidth="2" />
                                    <circle cx="895" cy="40" r="5" fill="#0071E3" stroke="#fff" strokeWidth="2" />
                                </svg>
                            </div>
                        </div>
                    </>
                )}
            </main>
        </div>
    );
}
