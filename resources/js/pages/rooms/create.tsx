import React, { useState } from 'react';
import { Head, Link, useForm, usePage } from '@inertiajs/react';
import { TopNav } from '@/components/teamforge/TopNav';
import { PillButton } from '@/components/teamforge/Foundations';
import { useLocale } from '@/lib/i18n';
import { cn } from '@/lib/utils';

interface TeamSummary {
    id: number;
    name: string;
    tag: string;
    members?: Array<{ id: number; user_id?: number | null; name: string; role: string; status: string }>;
}

export default function CreatePracticeRoom({
    team,
    userTeams = [],
    preset,
}: {
    team?: TeamSummary | null;
    userTeams?: TeamSummary[];
    preset?: {
        name: string;
        mode: string;
        duration: string;
        problems: string;
        tags: string[];
    };
}) {
    const { t } = useLocale();
    const { auth } = usePage<{ auth: { user?: { id: number } | null } }>().props;
    const [copied, setCopied] = useState(false);
    const [cfProblems, setCfProblems] = useState<
        Array<{ external_id: string; title: string; rating: number; tags: string[]; url: string }>
    >([]);
    const [cfSource, setCfSource] = useState<string | null>(null);
    const [loadingCf, setLoadingCf] = useState(false);

    const { data, setData, post, processing } = useForm({
        team_id: team?.id ?? userTeams[0]?.id ?? 0,
        name: preset?.name || (team ? `${team.tag} · Shortest paths lab` : 'Shortest paths lab'),
        mode: preset?.mode || 'Targeted Topic Drill',
        duration_seconds: 10800,
        problem_source: 'Codeforces API',
        difficulty_range: '1800–2000',
        selected_tags: preset?.tags || ['Graphs', 'Shortest paths'],
        problem_ids: preset?.problems || '20C, 449B',
        slot_duration_minutes: 15,
        queue_strategy: 'FIFO',
        grace_period_seconds: 60,
        invite_code: `TF-${Math.floor(100 + Math.random() * 900)}-ICPC`,
    });

    const selectedTeam = userTeams.find((tm) => tm.id === Number(data.team_id)) ?? team ?? userTeams[0];

    const toggleTag = (tag: string) => {
        const exists = data.selected_tags.includes(tag);
        setData(
            'selected_tags',
            exists ? data.selected_tags.filter((x) => x !== tag) : [...data.selected_tags, tag],
        );
    };

    const regenerateInvite = () => {
        const num = Math.floor(100 + Math.random() * 900);
        setData('invite_code', `TF-${num}-ICPC`);
    };

    const copyInvite = () => {
        navigator.clipboard?.writeText(`https://teamforge.app/join/${data.invite_code}`);
        setCopied(true);
        setTimeout(() => setCopied(false), 2000);
    };

    const handleLaunch = (e: React.FormEvent) => {
        e.preventDefault();
        post('/rooms');
    };

    const fetchFromCodeforces = async () => {
        setLoadingCf(true);
        try {
            const params = new URLSearchParams({
                tags: data.selected_tags.join(','),
                difficulty: data.difficulty_range,
                limit: '12',
                shuffle: '1',
            });
            const res = await fetch(`/api/adapters/codeforces/search?${params.toString()}`);
            if (res.ok) {
                const json = await res.json();
                setCfProblems(json.problems || []);
                setCfSource(json.source || null);
            }
        } finally {
            setLoadingCf(false);
        }
    };

    return (
        <div className="min-h-screen bg-[#F5F5F7] text-[#1D1D1F]">
            <Head title={t('Create Practice Room — TeamForge', 'Создать комнату — TeamForge')} />
            <TopNav active="workspace" />

            <main className="mx-auto max-w-[1120px] px-4 py-8 sm:px-6">
                <div className="flex flex-wrap items-start justify-between gap-4">
                    <div>
                        <div className="text-[11px] font-semibold tracking-[0.06em] text-[#6E6E73] uppercase">
                            {selectedTeam?.tag ?? 'TEAM'} / {t('PRACTICE ROOM', 'КОМНАТА ТРЕНИРОВКИ')}
                        </div>
                        <h1 className="mt-1 text-[34px] font-semibold tracking-tight text-[#1D1D1F]">
                            {t('A room for your next breakthrough.', 'Комната для следующего прорыва.')}
                        </h1>
                        <p className="mt-1 text-[14px] text-[#6E6E73]">
                            {t(
                                'Choose what to train. Bring the team together. Start when everyone is ready.',
                                'Выберите темы, соберите команду и запустите общий таймер.',
                            )}
                        </p>
                    </div>
                    <Link href="/workspace">
                        <PillButton variant="secondary" className="px-4 py-2 text-[12px]">
                            {t('Back to workspace', 'В рабочую зону')}
                        </PillButton>
                    </Link>
                </div>

                {userTeams.length === 0 ? (
                    <div className="mt-8 rounded-[24px] border border-[#E5E5EA] bg-white p-8 text-center">
                        <h2 className="text-[22px] font-semibold">
                            {t('Create or join a team first', 'Сначала создайте команду или вступите в неё')}
                        </h2>
                        <p className="mt-2 text-[14px] text-[#6E6E73]">
                            {t(
                                'Practice rooms belong to a team workspace.',
                                'Комнаты тренировок создаются внутри рабочего пространства команды.',
                            )}
                        </p>
                        <div className="mt-6 flex justify-center gap-3">
                            <Link href="/team/create">
                                <PillButton>{t('Create team', 'Создать команду')}</PillButton>
                            </Link>
                            <Link href="/team">
                                <PillButton variant="soft">{t('Join by code', 'Вступить по коду')}</PillButton>
                            </Link>
                        </div>
                    </div>
                ) : (
                <form onSubmit={handleLaunch} className="mt-7 grid gap-6 lg:grid-cols-12">
                    {/* Left Column */}
                    <div className="space-y-6 lg:col-span-7">
                        {/* 01 Set the round */}
                        <div className="rounded-[24px] border border-[#E5E5EA] bg-white p-6">
                            <h2 className="text-[17px] font-semibold">
                                <span className="mr-2 font-mono text-[#6E6E73]">01</span>
                                {t('Set the round', 'Параметры раунда')}
                            </h2>

                            {userTeams.length > 1 && (
                                <div className="mt-4">
                                    <label className="text-[12px] font-medium text-[#6E6E73]">
                                        {t('Team workspace', 'Команда')}
                                    </label>
                                    <select
                                        value={data.team_id}
                                        onChange={(e) => setData('team_id', Number(e.target.value))}
                                        className="mt-1.5 w-full cursor-pointer rounded-xl bg-[#F5F5F7] px-3.5 py-2.5 text-[14px] outline-none"
                                    >
                                        {userTeams.map((tm) => (
                                            <option key={tm.id} value={tm.id}>
                                                {tm.tag} · {tm.name}
                                            </option>
                                        ))}
                                    </select>
                                </div>
                            )}

                            <div className="mt-4">
                                <label className="text-[12px] font-medium text-[#6E6E73]">
                                    {t('Room name', 'Название комнаты')}
                                </label>
                                <input
                                    type="text"
                                    required
                                    value={data.name}
                                    onChange={(e) => setData('name', e.target.value)}
                                    className="mt-1.5 w-full rounded-xl bg-[#F5F5F7] px-3.5 py-2.5 text-[14px] outline-none"
                                />
                            </div>

                            <div className="mt-4 grid gap-3 sm:grid-cols-3">
                                {[
                                    { id: 'ICPC 5h', sub: t('Full contest simulation', 'Полный контест 5ч') },
                                    { id: 'Targeted Topic Drill', sub: t('Practice one weak area', 'Точечный разбор темы') },
                                    { id: 'Ghost Match', sub: t('Race a previous round', 'Гонка с архивом') },
                                ].map((m) => {
                                    const active = data.mode === m.id;
                                    return (
                                        <button
                                            key={m.id}
                                            type="button"
                                            onClick={() => setData('mode', m.id)}
                                            className={cn(
                                                'cursor-pointer rounded-2xl border p-3.5 text-left transition-all',
                                                active
                                                    ? 'border-[#0071E3] bg-[#E5F1FB]/50'
                                                    : 'border-[#E5E5EA] bg-[#F5F5F7]/70',
                                            )}
                                        >
                                            <div className="text-[13px] font-semibold text-[#1D1D1F]">
                                                {active ? '◉ ' : '○ '}
                                                {m.id}
                                            </div>
                                            <div className="mt-1 text-[11px] text-[#6E6E73]">{m.sub}</div>
                                        </button>
                                    );
                                })}
                            </div>

                            <div className="mt-4 grid gap-4 sm:grid-cols-2">
                                <div>
                                    <label className="text-[12px] font-medium text-[#6E6E73]">
                                        {t('Total round duration', 'Длительность раунда')}
                                    </label>
                                    <select
                                        value={data.duration_seconds}
                                        onChange={(e) => setData('duration_seconds', Number(e.target.value))}
                                        className="mt-1.5 w-full cursor-pointer rounded-xl bg-[#F5F5F7] px-3.5 py-2.5 font-mono text-[14px] outline-none"
                                    >
                                        <option value={3600}>01:00:00</option>
                                        <option value={4500}>01:15:00</option>
                                        <option value={10800}>03:00:00</option>
                                        <option value={18000}>05:00:00</option>
                                    </select>
                                </div>
                                <div>
                                    <label className="text-[12px] font-medium text-[#6E6E73]">
                                        {t('Start behavior', 'Старт таймера')}
                                    </label>
                                    <div className="mt-1.5 rounded-xl bg-[#F5F5F7] px-3.5 py-2.5 text-[14px] text-[#1D1D1F]">
                                        {t('Host starts when ready', 'Капитан запускает по готовности')}
                                    </div>
                                </div>
                            </div>
                        </div>

                        {/* 02 Choose problem set */}
                        <div className="rounded-[24px] border border-[#E5E5EA] bg-white p-6">
                            <div className="flex flex-wrap items-center justify-between gap-2">
                                <h2 className="text-[17px] font-semibold">
                                    <span className="mr-2 font-mono text-[#6E6E73]">02</span>
                                    {t('Choose the problem set', 'Выбор комплекта задач')}
                                </h2>
                                <button
                                    type="button"
                                    onClick={fetchFromCodeforces}
                                    disabled={loadingCf}
                                    className="cursor-pointer rounded-full bg-[#E5F1FB] px-3.5 py-1.5 text-[12px] font-medium text-[#0071E3] hover:bg-[#D5E9FA]"
                                >
                                    {loadingCf
                                        ? t('Loading from CF...', 'Загрузка с CF...')
                                        : cfProblems.length > 0
                                          ? t('Shuffle new problems', 'Обновить подборку CF')
                                          : t('Fetch from Codeforces API', 'Загрузить с Codeforces API')}
                                </button>
                            </div>

                            <div className="mt-4 grid gap-4 sm:grid-cols-2">
                                <div>
                                    <label className="text-[12px] font-medium text-[#6E6E73]">
                                        {t('Problem source', 'Источник задач')}
                                    </label>
                                    <select
                                        value={data.problem_source}
                                        onChange={(e) => setData('problem_source', e.target.value)}
                                        className="mt-1.5 w-full cursor-pointer rounded-xl bg-[#F5F5F7] px-3.5 py-2.5 text-[14px] outline-none"
                                    >
                                        <option>Codeforces API</option>
                                        <option>AtCoder</option>
                                    </select>
                                </div>
                                <div>
                                    <label className="text-[12px] font-medium text-[#6E6E73]">
                                        {t('Difficulty range', 'Сложность')}
                                    </label>
                                    <select
                                        value={data.difficulty_range}
                                        onChange={(e) => setData('difficulty_range', e.target.value)}
                                        className="mt-1.5 w-full cursor-pointer rounded-xl bg-[#F5F5F7] px-3.5 py-2.5 font-mono text-[14px] outline-none"
                                    >
                                        <option>1400–1700</option>
                                        <option>1800–2000</option>
                                        <option>2000–2400</option>
                                    </select>
                                </div>
                            </div>

                            <div className="mt-4 flex flex-wrap gap-2">
                                {['Graphs', 'Shortest paths', 'Trees', 'DP', 'Data structures'].map((tag) => {
                                    const selected = data.selected_tags.includes(tag);
                                    return (
                                        <button
                                            key={tag}
                                            type="button"
                                            onClick={() => toggleTag(tag)}
                                            className={cn(
                                                'cursor-pointer rounded-full px-3.5 py-1.5 text-[12px] font-medium transition-all',
                                                selected
                                                    ? 'bg-[#E5F1FB] text-[#0071E3]'
                                                    : 'bg-[#F5F5F7] text-[#6E6E73]',
                                            )}
                                        >
                                            {tag}
                                        </button>
                                    );
                                })}
                            </div>

                            <div className="mt-4">
                                <label className="text-[12px] font-medium text-[#6E6E73]">
                                    {t('Hand-picked problem IDs', 'ID задач (через запятую)')}
                                </label>
                                <input
                                    type="text"
                                    value={data.problem_ids}
                                    onChange={(e) => setData('problem_ids', e.target.value)}
                                    className="mt-1.5 w-full rounded-xl bg-[#F5F5F7] px-3.5 py-2.5 font-mono text-[14px] outline-none"
                                />
                            </div>

                            {cfProblems.length > 0 && (
                                <div className="mt-4 space-y-2 rounded-2xl bg-[#F5F5F7] p-3.5">
                                    <div className="flex items-center justify-between text-[11px] font-semibold text-[#6E6E73] uppercase">
                                        <span>{t('Codeforces API Preview', 'Найдено в Codeforces API')}</span>
                                        <div className="flex items-center gap-3">
                                            <button
                                                type="button"
                                                onClick={() => {
                                                    const top4 = cfProblems
                                                        .slice(0, 4)
                                                        .map((p) => p.external_id.replace('CF ', ''));
                                                    setData('problem_ids', top4.join(', '));
                                                }}
                                                className="cursor-pointer font-semibold text-[#0071E3] normal-case hover:underline"
                                            >
                                                {t('Use top 4', 'Взять первые 4')}
                                            </button>
                                            <span className="font-mono text-[#248A3D]">
                                                {cfProblems.length} · {cfSource ?? 'live'}
                                            </span>
                                        </div>
                                    </div>
                                    {cfProblems.map((p) => {
                                        const shortId = p.external_id.replace('CF ', '');
                                        return (
                                            <div
                                                key={p.external_id}
                                                className="flex items-center justify-between gap-2 rounded-xl bg-white px-3.5 py-2 text-[13px]"
                                            >
                                                <div className="flex items-center gap-2.5">
                                                    <span className="font-mono text-[12px] font-semibold text-[#0071E3]">
                                                        {p.external_id}
                                                    </span>
                                                    <a
                                                        href={p.url}
                                                        target="_blank"
                                                        rel="noreferrer"
                                                        className="font-medium text-[#1D1D1F] hover:underline"
                                                    >
                                                        {p.title}
                                                    </a>
                                                </div>
                                                <div className="flex items-center gap-2.5">
                                                    <span className="font-mono text-[12px] text-[#6E6E73]">
                                                        {p.rating}
                                                    </span>
                                                    <button
                                                        type="button"
                                                        onClick={() => {
                                                            const list = data.problem_ids
                                                                .split(',')
                                                                .map((s) => s.trim())
                                                                .filter(Boolean);
                                                            if (!list.includes(shortId)) {
                                                                setData('problem_ids', [...list, shortId].join(', '));
                                                            }
                                                        }}
                                                        className="cursor-pointer text-[11px] font-semibold text-[#0071E3] hover:underline"
                                                    >
                                                        + {t('Add', 'Добавить')}
                                                    </button>
                                                </div>
                                            </div>
                                        );
                                    })}
                                </div>
                            )}
                        </div>

                        {/* 03 Keep the keyboard fair */}
                        <div className="rounded-[24px] border border-[#E5E5EA] bg-white p-6">
                            <h2 className="text-[17px] font-semibold">
                                <span className="mr-2 font-mono text-[#6E6E73]">03</span>
                                {t('Keep the keyboard fair', 'Правила очереди к ПК')}
                            </h2>

                            <div className="mt-4 grid gap-4 sm:grid-cols-3">
                                <div>
                                    <label className="text-[12px] font-medium text-[#6E6E73]">
                                        {t('Slot duration', 'Слот')}
                                    </label>
                                    <select
                                        value={data.slot_duration_minutes}
                                        onChange={(e) => setData('slot_duration_minutes', Number(e.target.value))}
                                        className="mt-1.5 w-full cursor-pointer rounded-xl bg-[#F5F5F7] px-3 py-2.5 text-[13px] outline-none"
                                    >
                                        <option value={10}>10 min</option>
                                        <option value={15}>15 min</option>
                                        <option value={20}>20 min</option>
                                    </select>
                                </div>
                                <div>
                                    <label className="text-[12px] font-medium text-[#6E6E73]">
                                        {t('Queue strategy', 'Стратегия')}
                                    </label>
                                    <select
                                        value={data.queue_strategy}
                                        onChange={(e) => setData('queue_strategy', e.target.value)}
                                        className="mt-1.5 w-full cursor-pointer rounded-xl bg-[#F5F5F7] px-3 py-2.5 text-[13px] outline-none"
                                    >
                                        <option>FIFO</option>
                                        <option>Shortest Job First</option>
                                        <option>Urgency Priority</option>
                                    </select>
                                </div>
                                <div>
                                    <label className="text-[12px] font-medium text-[#6E6E73]">
                                        {t('Grace period', 'Буфер')}
                                    </label>
                                    <select
                                        value={data.grace_period_seconds}
                                        onChange={(e) => setData('grace_period_seconds', Number(e.target.value))}
                                        className="mt-1.5 w-full cursor-pointer rounded-xl bg-[#F5F5F7] px-3 py-2.5 text-[13px] outline-none"
                                    >
                                        <option value={30}>30 sec</option>
                                        <option value={60}>60 sec</option>
                                    </select>
                                </div>
                            </div>

                            <div className="mt-4 rounded-xl bg-[#FFF5E5] px-4 py-2.5 text-[12px] text-[#B25000]">
                                <strong>OverdueState</strong> ·{' '}
                                {t(
                                    'Notify the team after grace. Attribute extra minutes to the current holder until control is passed.',
                                    'Уведомляет команду после буфера и фиксирует перерасход времени.',
                                )}
                            </div>
                        </div>
                    </div>

                    {/* Right Column: Invite & Launch */}
                    <div className="space-y-6 lg:col-span-5">
                        <div className="rounded-[24px] border border-[#E5E5EA] bg-white p-6">
                            <h2 className="text-[20px] font-semibold text-[#1D1D1F]">
                                {t('Bring your team in.', 'Пригласите команду.')}
                            </h2>
                            <p className="mt-1 text-[13px] text-[#6E6E73]">
                                {t('Share this room before starting the timer.', 'Отправьте код до запуска таймера.')}
                            </p>

                            <div className="mt-4 text-[10px] font-semibold tracking-[0.06em] text-[#8E8E93] uppercase">
                                {t('INVITE CODE', 'КОД ПРИГЛАШЕНИЯ')}
                            </div>
                            <div className="mt-1.5 rounded-2xl bg-[#F5F5F7] p-4">
                                <div className="font-mono text-[24px] font-semibold tracking-wider text-[#1D1D1F]">
                                    {data.invite_code}
                                </div>
                                <div className="mt-1 font-mono text-[11px] text-[#8E8E93]">
                                    teamforge.app/join/{data.invite_code}
                                </div>
                            </div>

                            <PillButton type="button" onClick={copyInvite} className="mt-4 w-full">
                                {copied ? t('Invite link copied!', 'Ссылка скопирована!') : t('Copy invite link', 'Скопировать ссылку')}
                            </PillButton>

                            <div className="mt-4 rounded-2xl bg-[#E8F6EC] p-4 text-[12px] text-[#248A3D]">
                                <div className="font-semibold">● {t('Quick-join token active', 'Токен быстрого входа активен')}</div>
                                <div className="mt-1 opacity-90">
                                    {t(
                                        'Valid until the round starts. Admission locks when the host launches the session.',
                                        'Действует до старта раунда.',
                                    )}
                                </div>
                            </div>

                            <button
                                type="button"
                                onClick={regenerateInvite}
                                className="mt-4 cursor-pointer text-[12px] font-medium text-[#0071E3] hover:underline"
                            >
                                {t('Regenerate invite', 'Обновить код')}
                            </button>
                        </div>

                        <div className="rounded-[24px] border border-[#E5E5EA] bg-white p-6">
                            <div className="flex items-center justify-between">
                                <h3 className="text-[18px] font-semibold text-[#1D1D1F]">
                                    {t('Ready together.', 'Готовы к старту.')}
                                </h3>
                                <span className="font-mono text-[12px] font-medium text-[#248A3D]">
                                    1 / {(selectedTeam?.members?.length ?? 1)} {t('in lobby', 'в лобби')}
                                </span>
                            </div>

                            <div className="mt-4 space-y-2.5">
                                {(selectedTeam?.members ?? []).map((m) => {
                                    const isHost = m.user_id && auth?.user?.id && m.user_id === auth.user.id;
                                    return (
                                        <div key={m.id} className="rounded-xl bg-[#F5F5F7] px-4 py-3">
                                            <div className="text-[13px] font-semibold text-[#1D1D1F]">{m.name}</div>
                                            <div
                                                className={cn(
                                                    'mt-0.5 text-[11px]',
                                                    isHost ? 'text-[#248A3D]' : 'text-[#8E8E93]',
                                                )}
                                            >
                                                ●{' '}
                                                {isHost
                                                    ? t('Host · Ready in lobby', 'Капитан · В лобби')
                                                    : t('Awaiting room join', 'Ожидает входа в комнату')}
                                            </div>
                                        </div>
                                    );
                                })}
                            </div>

                            <div className="mt-4 text-[11px] font-medium text-[#248A3D]">
                                ● {t('Live lobby · synced via Reverb', 'Живое лобби · синхронизация Reverb')}
                            </div>

                            <PillButton type="submit" disabled={processing} className="mt-4 w-full py-3">
                                {processing
                                    ? t('Launching room...', 'Запуск комнаты...')
                                    : t('Launch practice room', 'Запустить комнату')}
                            </PillButton>
                        </div>
                    </div>
                </form>
                )}
            </main>
        </div>
    );
}
