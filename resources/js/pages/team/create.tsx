import React, { useState } from 'react';
import { Head, Link, useForm } from '@inertiajs/react';
import { Plus, Trash2 } from 'lucide-react';
import { TopNav } from '@/components/teamforge/TopNav';
import { PillButton, StatusPill } from '@/components/teamforge/Foundations';
import { useLocale } from '@/lib/i18n';
import { cn } from '@/lib/utils';

interface CurrentUserProp {
    id: number;
    name: string;
    handle: string;
}

export default function CreateTeam({ currentUser }: { currentUser: CurrentUserProp }) {
    const { t } = useLocale();
    const [newName, setNewName] = useState('');
    const [newHandle, setNewHandle] = useState('');
    const [newRole, setNewRole] = useState<'Competitor' | 'Team lead'>('Competitor');

    const { data, setData, post, processing, errors } = useForm({
        name: '',
        tag: '',
        target_format: 'ICPC Style 5h',
        contest_source: 'Codeforces API',
        alternative_adapter: 'AtCoder',
        queue_strategy: 'FIFO',
        slot_duration_minutes: 15,
        grace_period_seconds: 60,
        timeout_behavior: 'OverdueState · notify team',
        members: [
            {
                name: currentUser.name,
                handle: currentUser.handle,
                role: 'Team lead',
                status: 'Joined',
            },
        ],
    });

    const addMember = () => {
        if (!newName.trim() || !newHandle.trim()) return;
        setData('members', [
            ...data.members,
            {
                name: newName.trim(),
                handle: newHandle.trim(),
                role: newRole,
                status: 'Invite sent',
            },
        ]);
        setNewName('');
        setNewHandle('');
        setNewRole('Competitor');
    };

    const removeMember = (idx: number) => {
        if (idx === 0) return;
        setData(
            'members',
            data.members.filter((_, i) => i !== idx),
        );
    };

    const handleSubmit = (e: React.FormEvent) => {
        e.preventDefault();
        post('/team');
    };

    return (
        <div className="min-h-screen bg-[#F5F5F7] text-[#1D1D1F]">
            <Head title={t('Create / Manage Team — TeamForge', 'Создать команду — TeamForge')} />
            <TopNav active="team" />

            <main className="mx-auto max-w-[1120px] px-4 py-8 sm:px-6">
                <div className="flex flex-wrap items-start justify-between gap-4">
                    <div>
                        <div className="text-[11px] font-semibold tracking-[0.06em] text-[#6E6E73] uppercase">
                            {t('TEAM WORKSPACE / CREATE TEAM', 'КОМАНДНАЯ ЗОНА / СОЗДАНИЕ КОМАНДЫ')}
                        </div>
                        <h1 className="mt-1 text-[34px] font-semibold tracking-tight text-[#1D1D1F]">
                            {t('Build your starting three.', 'Соберите стартовую тройку.')}
                        </h1>
                        <p className="mt-1 text-[14px] text-[#6E6E73]">
                            {t(
                                'Set your squad, choose a format and make every keyboard minute count.',
                                'Настройте состав, формат тренировок и честные правила очереди к ПК.',
                            )}
                        </p>
                    </div>
                    <Link href="/team">
                        <PillButton variant="soft" className="px-4 py-2 text-[12px]">
                            {t('My teams', 'Мои команды')}
                        </PillButton>
                    </Link>
                </div>

                {/* 3-Step Indicator */}
                <div className="mt-7 grid gap-4 border-b border-[#E5E5EA] pb-5 sm:grid-cols-3">
                    <div className="flex items-start gap-3">
                        <span className="font-mono text-[15px] font-semibold text-[#0071E3]">01</span>
                        <div>
                            <div className="text-[13px] font-semibold">{t('Team identity', 'Профиль команды')}</div>
                            <div className="text-[12px] text-[#6E6E73]">{t('Name your squad', 'Название и тег')}</div>
                        </div>
                    </div>
                    <div className="flex items-start gap-3">
                        <span className="font-mono text-[15px] font-semibold text-[#0071E3]">02</span>
                        <div>
                            <div className="text-[13px] font-semibold">{t('Practice format', 'Формат практики')}</div>
                            <div className="text-[12px] text-[#6E6E73]">{t('Choose how you train', 'Источник и очередь')}</div>
                        </div>
                    </div>
                    <div className="flex items-start gap-3">
                        <span className="font-mono text-[15px] font-semibold text-[#0071E3]">03</span>
                        <div>
                            <div className="text-[13px] font-semibold">{t('Roster & rules', 'Состав и правила')}</div>
                            <div className="text-[12px] text-[#6E6E73]">{t('Make the hand-off fair', 'Честная передача ПК')}</div>
                        </div>
                    </div>
                </div>

                <form onSubmit={handleSubmit} className="mt-6 grid gap-6 lg:grid-cols-12">
                    {/* Left Column */}
                    <div className="space-y-6 lg:col-span-7">
                        {/* 01 Team Identity */}
                        <div className="rounded-[24px] border border-[#E5E5EA] bg-white p-6">
                            <h2 className="text-[17px] font-semibold">
                                <span className="mr-2 font-mono text-[#6E6E73]">01</span>
                                {t('Team identity', 'Профиль команды')}
                            </h2>
                            <div className="mt-4 grid gap-4 sm:grid-cols-2">
                                <div>
                                    <label className="text-[12px] font-medium text-[#6E6E73]">
                                        {t('Team name', 'Название команды')}
                                    </label>
                                    <input
                                        type="text"
                                        required
                                        placeholder={t('e.g. Kyiv Algorithms', 'Например, МГУ Альфа')}
                                        value={data.name}
                                        onChange={(e) => setData('name', e.target.value)}
                                        className="mt-1.5 w-full rounded-xl bg-[#F5F5F7] px-3.5 py-2.5 text-[14px] outline-none focus:ring-2 focus:ring-[#0071E3]/30"
                                    />
                                    {errors.name && (
                                        <p className="mt-1 text-[12px] text-[#D70015]">{errors.name}</p>
                                    )}
                                </div>
                                <div>
                                    <label className="text-[12px] font-medium text-[#6E6E73]">
                                        {t('Squad tag', 'Тег команды')}
                                    </label>
                                    <input
                                        type="text"
                                        required
                                        maxLength={16}
                                        placeholder="ALPHA"
                                        value={data.tag}
                                        onChange={(e) => setData('tag', e.target.value.toUpperCase())}
                                        className="mt-1.5 w-full rounded-xl bg-[#F5F5F7] px-3.5 py-2.5 font-mono text-[14px] uppercase outline-none focus:ring-2 focus:ring-[#0071E3]/30"
                                    />
                                    {errors.tag && (
                                        <p className="mt-1 text-[12px] text-[#D70015]">{errors.tag}</p>
                                    )}
                                </div>
                            </div>
                        </div>

                        {/* 02 Choose your practice */}
                        <div className="rounded-[24px] border border-[#E5E5EA] bg-white p-6">
                            <h2 className="text-[17px] font-semibold">
                                <span className="mr-2 font-mono text-[#6E6E73]">02</span>
                                {t('Choose your practice', 'Формат тренировок')}
                            </h2>

                            <div className="mt-4 text-[12px] font-medium text-[#6E6E73]">
                                {t('Target format', 'Целевой формат')}
                            </div>
                            <div className="mt-2 grid gap-3 sm:grid-cols-3">
                                {[
                                    { id: 'ICPC Style 5h', sub: t('3 people · 1 machine', '3 участника · 1 ПК') },
                                    { id: 'Custom Sprint', sub: t('Your time, your rules', 'Свой таймер и правила') },
                                    { id: 'Ghost Match', sub: t('Race a past round', 'Гонка с архивом') },
                                ].map((fmt) => {
                                    const active = data.target_format === fmt.id;
                                    return (
                                        <button
                                            key={fmt.id}
                                            type="button"
                                            onClick={() => setData('target_format', fmt.id)}
                                            className={cn(
                                                'cursor-pointer rounded-2xl border p-3.5 text-left transition-all',
                                                active
                                                    ? 'border-[#0071E3] bg-[#E5F1FB]/50'
                                                    : 'border-[#E5E5EA] bg-[#F5F5F7]/70 hover:bg-[#F5F5F7]',
                                            )}
                                        >
                                            <div className="text-[13px] font-semibold text-[#1D1D1F]">
                                                {active ? '◉ ' : '○ '}
                                                {fmt.id}
                                            </div>
                                            <div className="mt-1 text-[11px] text-[#6E6E73]">{fmt.sub}</div>
                                        </button>
                                    );
                                })}
                            </div>

                            <div className="mt-5 grid gap-4 sm:grid-cols-2">
                                <div>
                                    <label className="text-[12px] font-medium text-[#6E6E73]">
                                        {t('Contest source', 'Источник задач')}
                                    </label>
                                    <select
                                        value={data.contest_source}
                                        onChange={(e) => setData('contest_source', e.target.value)}
                                        className="mt-1.5 w-full cursor-pointer rounded-xl bg-[#F5F5F7] px-3.5 py-2.5 text-[14px] outline-none"
                                    >
                                        <option>Codeforces API</option>
                                        <option>AtCoder</option>
                                    </select>
                                </div>
                                <div>
                                    <label className="text-[12px] font-medium text-[#6E6E73]">
                                        {t('Alternative adapter', 'Дополнительный адаптер')}
                                    </label>
                                    <select
                                        value={data.alternative_adapter}
                                        onChange={(e) => setData('alternative_adapter', e.target.value)}
                                        className="mt-1.5 w-full cursor-pointer rounded-xl bg-[#F5F5F7] px-3.5 py-2.5 text-[14px] outline-none"
                                    >
                                        <option>AtCoder</option>
                                        <option>Codeforces Gym</option>
                                    </select>
                                </div>
                            </div>

                            <div className="mt-5">
                                <div className="text-[12px] font-medium text-[#6E6E73]">
                                    {t('Queue strategy', 'Стратегия очереди')}
                                </div>
                                <div className="mt-2 flex flex-wrap gap-2">
                                    {['FIFO', 'Shortest Job First', 'Urgency Priority'].map((q) => (
                                        <button
                                            key={q}
                                            type="button"
                                            onClick={() => setData('queue_strategy', q)}
                                            className={cn(
                                                'cursor-pointer rounded-full px-4 py-2 text-[12px] font-medium transition-all',
                                                data.queue_strategy === q
                                                    ? 'bg-[#0071E3] text-white'
                                                    : 'bg-[#E5F1FB] text-[#0071E3]',
                                            )}
                                        >
                                            {q}
                                        </button>
                                    ))}
                                </div>
                            </div>
                        </div>

                        {/* 03 Roster */}
                        <div className="rounded-[24px] border border-[#E5E5EA] bg-white p-6">
                            <div className="flex items-center justify-between">
                                <h2 className="text-[17px] font-semibold">
                                    <span className="mr-2 font-mono text-[#6E6E73]">03</span>
                                    {t('Your roster', 'Состав команды')}
                                </h2>
                                <span className="font-mono text-[12px] text-[#6E6E73]">
                                    {data.members.length} / 3 {t('teammates', 'участников')}
                                </span>
                            </div>

                            <div className="mt-4 divide-y divide-[#F0F0F3]">
                                {data.members.map((m, idx) => (
                                    <div key={idx} className="flex items-center justify-between gap-2 py-3 text-[13px]">
                                        <span className="font-medium text-[#1D1D1F]">{m.name}</span>
                                        <span className="font-mono text-[#6E6E73]">
                                            {m.role} · {m.handle}
                                        </span>
                                        <div className="flex items-center gap-3">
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
                                            {idx > 0 && (
                                                <button
                                                    type="button"
                                                    onClick={() => removeMember(idx)}
                                                    className="cursor-pointer text-[#8E8E93] hover:text-[#D70015]"
                                                >
                                                    <Trash2 className="size-4" />
                                                </button>
                                            )}
                                        </div>
                                    </div>
                                ))}
                            </div>

                            {/* Add Teammate Form */}
                            <div className="mt-4 grid gap-2.5 rounded-2xl bg-[#F5F5F7] p-3.5 sm:grid-cols-12">
                                <input
                                    type="text"
                                    placeholder={t('Teammate name', 'Имя участника')}
                                    value={newName}
                                    onChange={(e) => setNewName(e.target.value)}
                                    className="rounded-xl bg-white px-3 py-2 text-[13px] outline-none sm:col-span-4"
                                />
                                <input
                                    type="text"
                                    placeholder={t('CF handle or email', 'CF хендл или email')}
                                    value={newHandle}
                                    onChange={(e) => setNewHandle(e.target.value)}
                                    className="rounded-xl bg-white px-3 py-2 font-mono text-[13px] outline-none sm:col-span-4"
                                />
                                <select
                                    value={newRole}
                                    onChange={(e) => setNewRole(e.target.value as 'Competitor' | 'Team lead')}
                                    className="rounded-xl bg-white px-2.5 py-2 text-[12px] outline-none sm:col-span-2"
                                >
                                    <option value="Competitor">Competitor</option>
                                    <option value="Team lead">Team lead</option>
                                </select>
                                <button
                                    type="button"
                                    onClick={addMember}
                                    className="inline-flex cursor-pointer items-center justify-center gap-1 rounded-xl bg-[#0071E3] px-3 py-2 text-[12px] font-medium text-white hover:bg-[#0062C4] sm:col-span-2"
                                >
                                    <Plus className="size-3.5" />
                                    {t('Add', 'Добавить')}
                                </button>
                            </div>
                        </div>
                    </div>

                    {/* Right Column: Workstation Rules */}
                    <div className="space-y-6 lg:col-span-5">
                        <div className="rounded-[24px] border border-[#E5E5EA] bg-white p-6">
                            <h2 className="text-[22px] leading-snug font-semibold text-[#1D1D1F]">
                                {t('One workstation.\nEqual opportunity.', 'Один компьютер.\nРавные возможности.')}
                            </h2>
                            <p className="mt-2 text-[13px] text-[#6E6E73]">
                                {t(
                                    'Only the active slot holder can edit or submit. Teammates keep a read-only view.',
                                    'Только владелец активного слота редактирует код. Остальные видят режим чтения.',
                                )}
                            </p>

                            <div className="mt-5 space-y-4">
                                <div>
                                    <label className="text-[12px] font-medium text-[#6E6E73]">
                                        {t('Default slot duration', 'Длительность слота')}
                                    </label>
                                    <select
                                        value={data.slot_duration_minutes}
                                        onChange={(e) => setData('slot_duration_minutes', Number(e.target.value))}
                                        className="mt-1.5 w-full cursor-pointer rounded-xl bg-[#F5F5F7] px-3.5 py-2.5 text-[14px] outline-none"
                                    >
                                        <option value={10}>10 {t('minutes', 'минут')}</option>
                                        <option value={15}>15 {t('minutes', 'минут')}</option>
                                        <option value={20}>20 {t('minutes', 'минут')}</option>
                                    </select>
                                </div>

                                <div>
                                    <label className="text-[12px] font-medium text-[#6E6E73]">
                                        {t('Grace period', 'Буферное время')}
                                    </label>
                                    <select
                                        value={data.grace_period_seconds}
                                        onChange={(e) => setData('grace_period_seconds', Number(e.target.value))}
                                        className="mt-1.5 w-full cursor-pointer rounded-xl bg-[#F5F5F7] px-3.5 py-2.5 text-[14px] outline-none"
                                    >
                                        <option value={30}>30 {t('seconds', 'секунд')}</option>
                                        <option value={60}>60 {t('seconds', 'секунд')}</option>
                                        <option value={120}>120 {t('seconds', 'секунд')}</option>
                                    </select>
                                </div>

                                <div>
                                    <label className="text-[12px] font-medium text-[#6E6E73]">
                                        {t('On slot timeout', 'При истечении слота')}
                                    </label>
                                    <select
                                        value={data.timeout_behavior}
                                        onChange={(e) => setData('timeout_behavior', e.target.value)}
                                        className="mt-1.5 w-full cursor-pointer rounded-xl bg-[#F5F5F7] px-3.5 py-2.5 text-[14px] outline-none"
                                    >
                                        <option>OverdueState · notify team</option>
                                        <option>Auto-pass after grace</option>
                                    </select>
                                </div>
                            </div>

                            <div className="mt-5 rounded-2xl bg-[#FFF5E5] p-4 text-[12px] text-[#B25000]">
                                <div className="font-semibold">
                                    {t('A clear nudge, not a surprise.', 'Мягкое уведомление без срыва.')}
                                </div>
                                <div className="mt-1">
                                    {t(
                                        'The slot turns overdue after grace. Extra time is attributed to the active holder until they pass control.',
                                        'После буфера слот переходит в Overdue. Дополнительное время учитывается в телеметрии.',
                                    )}
                                </div>
                            </div>

                            <div className="mt-5 flex flex-wrap gap-2">
                                <StatusPill variant="free" label="FREE" />
                                <StatusPill variant="occupied" label="OCCUPIED" />
                                <StatusPill variant="overdue" label="OVERDUE" />
                            </div>
                        </div>

                        <div className="rounded-[24px] border border-[#E5E5EA] bg-white p-6">
                            <div className="text-[14px] font-semibold text-[#248A3D]">
                                {t('Practice Mirror Only', 'Только зеркало практики')}
                            </div>
                            <p className="mt-1.5 text-[12px] leading-relaxed text-[#6E6E73]">
                                {t(
                                    'No official contest registration. No rated submissions. Your Codeforces and AtCoder ratings stay untouched.',
                                    'Никаких рейтинговых посылок. Ваши официальные аккаунты Codeforces и AtCoder в безопасности.',
                                )}
                            </p>
                        </div>

                        <div className="flex items-center justify-end gap-3">
                            <Link href="/team">
                                <PillButton type="button" variant="secondary">
                                    {t('Cancel', 'Отмена')}
                                </PillButton>
                            </Link>
                            <PillButton type="submit" disabled={processing}>
                                {processing
                                    ? t('Creating...', 'Создание...')
                                    : t('Create team', 'Создать команду')}
                            </PillButton>
                        </div>
                    </div>
                </form>
            </main>
        </div>
    );
}
