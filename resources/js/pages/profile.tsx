import React from 'react';
import { Head, Link, useForm, usePage } from '@inertiajs/react';
import { TopNav } from '@/components/teamforge/TopNav';
import { PillButton, StatCard, ToggleSwitch } from '@/components/teamforge/Foundations';
import { useLocale } from '@/lib/i18n';

interface ProfileUser {
    id: number;
    name: string;
    email: string;
    role: string;
    title?: string | null;
    codeforces_handle?: string | null;
    atcoder_handle?: string | null;
    avatar_url?: string | null;
    default_language: string;
    other_runtimes: string;
    editor_theme: string;
    editor_font: string;
    handoff_sound: boolean;
    slot_ending_alert: boolean;
    practice_summary: boolean;
    default_workspace: string;
    hosting_preference: string;
    default_queue_strategy: string;
}

export default function Profile({
    profileUser,
    stats,
}: {
    profileUser?: ProfileUser | null;
    stats: {
        practice_rounds: number;
        problems_solved: number;
        avg_time_to_ac: string;
        keyboard_share: string;
    };
}) {
    const { t } = useLocale();
    const { flash } = usePage<{ flash?: { success?: string } }>().props;

    const u = profileUser;
    const { data, setData, patch, processing } = useForm({
        name: u?.name ?? 'Alex Chen',
        title: u?.title ?? 'ICPC Competitor / Team Lead',
        codeforces_handle: u?.codeforces_handle ?? 'alex_c',
        atcoder_handle: u?.atcoder_handle ?? 'alex_chen',
        default_language: u?.default_language ?? 'C++20',
        other_runtimes: u?.other_runtimes ?? 'Python 3 · PyPy3',
        editor_theme: u?.editor_theme ?? 'Light',
        editor_font: u?.editor_font ?? 'Roboto Mono · 14 px',
        handoff_sound: u?.handoff_sound ?? true,
        slot_ending_alert: u?.slot_ending_alert ?? true,
        practice_summary: u?.practice_summary ?? true,
        default_workspace: u?.default_workspace ?? 'NORTH / Cloud',
        hosting_preference: u?.hosting_preference ?? 'TeamForge Cloud',
        default_queue_strategy: u?.default_queue_strategy ?? 'FIFO · 15-minute slots',
    });

    const submit = (e: React.FormEvent) => {
        e.preventDefault();
        patch('/profile/preferences', { preserveScroll: true });
    };

    return (
        <div className="min-h-screen bg-[#F5F5F7] text-[#1D1D1F]">
            <Head title={t('Profile & Preferences — TeamForge', 'Профиль и настройки — TeamForge')} />
            <TopNav active="profile" />

            <main className="mx-auto max-w-[1120px] px-4 py-8 sm:px-6">
                {flash?.success && (
                    <div className="mb-5 rounded-2xl border border-[#248A3D]/20 bg-[#E8F6EC] px-4 py-2.5 text-[13px] font-medium text-[#248A3D]">
                        {flash.success}
                    </div>
                )}

                <div className="text-[11px] font-semibold tracking-[0.06em] text-[#6E6E73] uppercase">
                    {t('YOUR WORKSPACE / PROFILE', 'ВАШЕ ПРОСТРАНСТВО / ПРОФИЛЬ')}
                </div>
                <h1 className="mt-1 text-[34px] font-semibold tracking-tight text-[#1D1D1F]">
                    {t('Ready for your next round.', 'Готов к следующему раунду.')}
                </h1>
                <p className="mt-1 text-[14px] text-[#6E6E73]">
                    {t(
                        'Your identity, training habits and single-PC defaults, in one place.',
                        'Ваш профиль, подключённые хендлы и настройки редактора в одном месте.',
                    )}
                </p>

                {/* Identity Card */}
                <div className="mt-7 rounded-[24px] border border-[#E5E5EA] bg-white p-6 sm:p-7">
                    <div className="flex flex-wrap items-center justify-between gap-4">
                        <div className="flex items-center gap-4">
                            <img
                                src={u?.avatar_url || '/images/alex-chen.png'}
                                alt={data.name}
                                className="size-16 rounded-full object-cover"
                            />
                            <div>
                                <h2 className="text-[22px] font-semibold text-[#1D1D1F]">
                                    {data.name}
                                </h2>
                                <div className="text-[13px] text-[#6E6E73]">{data.title}</div>
                                <div className="text-[12px] text-[#8E8E93]">
                                    NORTH · {t('University programming team', 'Университетская команда')}
                                </div>
                            </div>
                        </div>

                        <div className="flex items-center gap-2.5">
                            <span className="rounded-full bg-[#EEF0FF] px-3 py-1 text-[12px] font-semibold text-[#5E5CE6]">
                                Pro
                            </span>
                            {!u && (
                                <Link href="/login">
                                    <PillButton variant="soft" className="px-4 py-2 text-[12px]">
                                        {t('Sign in to save', 'Войти для сохранения')}
                                    </PillButton>
                                </Link>
                            )}
                        </div>
                    </div>

                    <div className="mt-5 grid gap-4 sm:grid-cols-2">
                        <div className="flex items-center justify-between rounded-xl bg-[#F5F5F7] px-4 py-3 text-[13px]">
                            <span className="font-mono">
                                Codeforces / <strong>{data.codeforces_handle || 'alex_c'}</strong>
                            </span>
                            <span className="font-medium text-[#248A3D]">
                                {t('Connected', 'Подключено')}
                            </span>
                        </div>
                        <div className="flex items-center justify-between rounded-xl bg-[#F5F5F7] px-4 py-3 text-[13px]">
                            <span className="font-mono">
                                AtCoder / <strong>{data.atcoder_handle || 'alex_chen'}</strong>
                            </span>
                            <span className="font-medium text-[#248A3D]">
                                {t('Connected', 'Подключено')}
                            </span>
                        </div>
                    </div>

                    <div className="mt-4 text-[12px] font-medium text-[#248A3D]">
                        ● {t('Practice Mirror Only — No Rating Risk', 'Только зеркало практики — без риска рейтинга')}
                    </div>
                </div>

                {/* 4 Stat Cards */}
                <div className="mt-6 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
                    <StatCard
                        label={t('Practice rounds', 'Тренировочных раундов')}
                        value={stats.practice_rounds}
                        subtitle={t('+4 in the last 30 days', '+4 за последние 30 дней')}
                    />
                    <StatCard
                        label={t('Problems solved', 'Решено задач')}
                        value={stats.problems_solved}
                        subtitle={t('Across 9 topic areas', 'По 9 темам')}
                    />
                    <StatCard
                        label={t('Average time-to-AC', 'Среднее время до AC')}
                        value={stats.avg_time_to_ac}
                        subtitle={t('−02:15 vs. last month', '−02:15 к прошлому месяцу')}
                        subtitleTone="green"
                    />
                    <StatCard
                        label={t('Personal keyboard share', 'Доля времени за ПК')}
                        value={stats.keyboard_share}
                        subtitle={t('Target range: 30–36%', 'Целевой диапазон: 30–36%')}
                    />
                </div>

                {/* Preferences Form */}
                <form onSubmit={submit} className="mt-6 grid gap-6 lg:grid-cols-2">
                    <div className="rounded-[24px] border border-[#E5E5EA] bg-white p-6">
                        <h3 className="text-[20px] font-semibold text-[#1D1D1F]">
                            {t('Make it feel like your setup.', 'Настройте среду под себя.')}
                        </h3>

                        <div className="mt-5 grid gap-4 sm:grid-cols-2">
                            <div>
                                <label className="text-[12px] font-medium text-[#6E6E73]">
                                    {t('Default language', 'Язык по умолчанию')}
                                </label>
                                <select
                                    value={data.default_language}
                                    onChange={(e) => setData('default_language', e.target.value)}
                                    className="mt-1.5 w-full cursor-pointer rounded-xl bg-[#F5F5F7] px-3.5 py-2.5 text-[13px] outline-none"
                                >
                                    <option>C++20</option>
                                    <option>Python 3</option>
                                    <option>Rust</option>
                                </select>
                            </div>
                            <div>
                                <label className="text-[12px] font-medium text-[#6E6E73]">
                                    {t('Other runtimes', 'Другие компиляторы')}
                                </label>
                                <select
                                    value={data.other_runtimes}
                                    onChange={(e) => setData('other_runtimes', e.target.value)}
                                    className="mt-1.5 w-full cursor-pointer rounded-xl bg-[#F5F5F7] px-3.5 py-2.5 text-[13px] outline-none"
                                >
                                    <option>Python 3 · PyPy3</option>
                                    <option>Java 21 · Kotlin</option>
                                </select>
                            </div>
                            <div>
                                <label className="text-[12px] font-medium text-[#6E6E73]">
                                    {t('Editor theme', 'Тема редактора')}
                                </label>
                                <select
                                    value={data.editor_theme}
                                    onChange={(e) => setData('editor_theme', e.target.value)}
                                    className="mt-1.5 w-full cursor-pointer rounded-xl bg-[#F5F5F7] px-3.5 py-2.5 text-[13px] outline-none"
                                >
                                    <option>Light</option>
                                    <option>High Contrast Light</option>
                                </select>
                            </div>
                            <div>
                                <label className="text-[12px] font-medium text-[#6E6E73]">
                                    {t('Editor font', 'Шрифт редактора')}
                                </label>
                                <select
                                    value={data.editor_font}
                                    onChange={(e) => setData('editor_font', e.target.value)}
                                    className="mt-1.5 w-full cursor-pointer rounded-xl bg-[#F5F5F7] px-3.5 py-2.5 text-[13px] outline-none"
                                >
                                    <option>Roboto Mono · 14 px</option>
                                    <option>Roboto Mono · 16 px</option>
                                </select>
                            </div>
                        </div>

                        <div className="mt-5 divide-y divide-[#F0F0F3]">
                            <ToggleSwitch
                                checked={data.handoff_sound}
                                onChange={(v) => setData('handoff_sound', v)}
                                label={t('Hand-off sound', 'Звук передачи слота')}
                                description={t('A quiet cue when it is your turn', 'Мягкий сигнал, когда наступает ваш ход')}
                            />
                            <ToggleSwitch
                                checked={data.slot_ending_alert}
                                onChange={(v) => setData('slot_ending_alert', v)}
                                label={t('Slot ending alert', 'Предупреждение за 60 сек')}
                                description={t('Notify me with 60 seconds left', 'Уведомить за минуту до конца слота')}
                            />
                            <ToggleSwitch
                                checked={data.practice_summary}
                                onChange={(v) => setData('practice_summary', v)}
                                label={t('Practice summary', 'Отчёт после раунда')}
                                description={t('Send a post-round recap', 'Отправлять сводку телеметрии')}
                            />
                        </div>
                    </div>

                    <div className="flex flex-col justify-between rounded-[24px] border border-[#E5E5EA] bg-white p-6">
                        <div>
                            <h3 className="text-[20px] font-semibold text-[#1D1D1F]">
                                {t('A familiar place to practice.', 'Привычное рабочее пространство.')}
                            </h3>

                            <div className="mt-5 space-y-4">
                                <div>
                                    <label className="text-[12px] font-medium text-[#6E6E73]">
                                        {t('Default workspace', 'Команда по умолчанию')}
                                    </label>
                                    <select
                                        value={data.default_workspace}
                                        onChange={(e) => setData('default_workspace', e.target.value)}
                                        className="mt-1.5 w-full cursor-pointer rounded-xl bg-[#F5F5F7] px-3.5 py-2.5 text-[13px] outline-none"
                                    >
                                        <option>NORTH / Cloud</option>
                                        <option>NORTH / Local Self-Hosted</option>
                                    </select>
                                </div>
                                <div>
                                    <label className="text-[12px] font-medium text-[#6E6E73]">
                                        {t('Hosting preference', 'Тип хостинга')}
                                    </label>
                                    <select
                                        value={data.hosting_preference}
                                        onChange={(e) => setData('hosting_preference', e.target.value)}
                                        className="mt-1.5 w-full cursor-pointer rounded-xl bg-[#F5F5F7] px-3.5 py-2.5 text-[13px] outline-none"
                                    >
                                        <option>TeamForge Cloud</option>
                                        <option>Community MIT (Self-Hosted)</option>
                                    </select>
                                </div>
                                <div>
                                    <label className="text-[12px] font-medium text-[#6E6E73]">
                                        {t('Default queue strategy', 'Стратегия очереди')}
                                    </label>
                                    <select
                                        value={data.default_queue_strategy}
                                        onChange={(e) => setData('default_queue_strategy', e.target.value)}
                                        className="mt-1.5 w-full cursor-pointer rounded-xl bg-[#F5F5F7] px-3.5 py-2.5 text-[13px] outline-none"
                                    >
                                        <option>FIFO · 15-minute slots</option>
                                        <option>Shortest Job First · 15-minute slots</option>
                                        <option>Urgency Priority · 15-minute slots</option>
                                    </select>
                                </div>
                            </div>
                        </div>

                        <div className="mt-6 flex items-center justify-end gap-3">
                            <Link href="/workspace">
                                <PillButton type="button" variant="secondary">
                                    {t('Cancel', 'Отмена')}
                                </PillButton>
                            </Link>
                            <PillButton type="submit" disabled={processing}>
                                {processing
                                    ? t('Saving...', 'Сохранение...')
                                    : t('Save preferences', 'Сохранить настройки')}
                            </PillButton>
                        </div>
                    </div>
                </form>
            </main>
        </div>
    );
}
