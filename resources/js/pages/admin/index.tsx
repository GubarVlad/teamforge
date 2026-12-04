import React, { useState } from 'react';
import { Head, router, useForm, usePage } from '@inertiajs/react';
import { TopNav } from '@/components/teamforge/TopNav';
import { PillButton, StatCard, ToggleSwitch } from '@/components/teamforge/Foundations';
import { useLocale } from '@/lib/i18n';
import { cn } from '@/lib/utils';

type AdminTab =
    | 'overview'
    | 'organizations'
    | 'plans'
    | 'adapters'
    | 'workers'
    | 'health'
    | 'users';

interface TeamRow {
    id: number;
    name: string;
    tag: string;
    type: 'Team' | 'University';
    tier: 'Community MIT' | 'Cloud Free' | 'Pro' | 'Campus';
    status: string;
    monthly_contest_limit: number;
    monthly_contests_used: number;
    retention_days: number;
    ghost_match_enabled: boolean;
    pdf_export_enabled: boolean;
    multi_tenancy_enabled: boolean;
    members_count?: number;
}

interface UserRow {
    id: number;
    name: string;
    email: string;
    role: 'owner' | 'admin' | 'member';
    codeforces_handle?: string | null;
    atcoder_handle?: string | null;
    locale: string;
    created_at: string;
}

interface SettingsBundle {
    admission_policies: {
        allow_owner_invitations: boolean;
        require_verified_campus_domain: boolean;
        self_service_org_creation: boolean;
    };
    adapter_settings: {
        scheduled_source_refresh: boolean;
        enforce_practice_only_submissions: boolean;
        enable_atcoder_adapter: boolean;
    };
    recovery_policy: {
        require_channel_authorization: boolean;
        restart_unhealthy_workers: boolean;
        pause_new_background_jobs: boolean;
    };
    alerts_maintenance: {
        notify_platform_owners: boolean;
        alert_on_latency_500ms: boolean;
        read_only_maintenance_mode: boolean;
    };
}

export default function AdminIndex({
    tab: initialTab = 'overview',
    teams = [],
    users = [],
    metrics,
    settings,
}: {
    tab?: string;
    teams: TeamRow[];
    users: UserRow[];
    metrics: {
        active_workspaces: number;
        monthly_contests: number;
        cloud_free: number;
        pro_campus: number;
        active_rooms: number;
        registered_users: number;
    };
    settings: SettingsBundle;
}) {
    const { t } = useLocale();
    const { flash } = usePage<{ flash?: { success?: string } }>().props;

    const [activeTab, setActiveTab] = useState<AdminTab>((initialTab as AdminTab) || 'overview');
    const [search, setSearch] = useState('');
    const [tierFilter, setTierFilter] = useState('all');
    const [selectedTeamId, setSelectedTeamId] = useState<number>(teams[0]?.id ?? 1);
    const [showAddModal, setShowAddModal] = useState(false);

    // Local state for platform settings
    const [admission, setAdmission] = useState(settings.admission_policies);
    const [adapters, setAdapters] = useState(settings.adapter_settings);
    const [recovery, setRecovery] = useState(settings.recovery_policy);
    const [alerts, setAlerts] = useState(settings.alerts_maintenance);

    const selectedTeam = teams.find((tm) => tm.id === selectedTeamId) ?? teams[0];

    const [quotaTier, setQuotaTier] = useState(selectedTeam?.tier ?? 'Pro');
    const [quotaLimit, setQuotaLimit] = useState(selectedTeam?.monthly_contest_limit ?? 50);
    const [quotaRetention, setQuotaRetention] = useState(selectedTeam?.retention_days ?? 180);

    const selectTeamForManage = (tm: TeamRow) => {
        setSelectedTeamId(tm.id);
        setQuotaTier(tm.tier);
        setQuotaLimit(tm.monthly_contest_limit);
        setQuotaRetention(tm.retention_days);
    };

    const addTenantForm = useForm({
        name: '',
        tag: '',
        type: 'Team',
        tier: 'Pro',
        monthly_contest_limit: 50,
        retention_days: 180,
    });

    const handleAddTenant = (e: React.FormEvent) => {
        e.preventDefault();
        addTenantForm.post('/admin/tenants', {
            preserveScroll: true,
            onSuccess: () => {
                setShowAddModal(false);
                addTenantForm.reset();
            },
        });
    };

    const handleSaveQuota = () => {
        if (!selectedTeam) return;
        router.patch(
            `/admin/tenants/${selectedTeam.id}`,
            {
                tier: quotaTier,
                monthly_contest_limit: Number(quotaLimit),
                retention_days: Number(quotaRetention),
            },
            { preserveScroll: true },
        );
    };

    const handleToggleCapability = (
        field: 'ghost_match_enabled' | 'pdf_export_enabled' | 'multi_tenancy_enabled',
        val: boolean,
    ) => {
        if (!selectedTeam) return;
        router.patch(`/admin/tenants/${selectedTeam.id}`, { [field]: val }, { preserveScroll: true });
    };

    const saveSetting = (key: keyof SettingsBundle, value: Record<string, boolean>) => {
        router.patch('/admin/settings', { key, value }, { preserveScroll: true });
    };

    const filteredTeams = teams.filter((tm) => {
        const matchesQuery =
            tm.name.toLowerCase().includes(search.toLowerCase()) ||
            tm.tag.toLowerCase().includes(search.toLowerCase());
        const matchesTier = tierFilter === 'all' || tm.tier === tierFilter;
        return matchesQuery && matchesTier;
    });

    const sidebarItems: Array<{ key: AdminTab; label: string }> = [
        { key: 'overview', label: t('Overview', 'Обзор') },
        { key: 'organizations', label: t('Organizations & Tenants', 'Организации и тенанты') },
        { key: 'plans', label: t('Plans & Quotas', 'Тарифы и квоты') },
        { key: 'adapters', label: t('Codeforces & Adapters', 'Codeforces и адаптеры') },
        { key: 'workers', label: t('Reverb & Workers', 'Reverb и воркеры') },
        { key: 'health', label: t('System Health', 'Состояние системы') },
        { key: 'users', label: t(`Registered Users (${users.length})`, `Пользователи (${users.length})`) },
    ];

    const headerTitle: Record<AdminTab, string> = {
        overview: t('A clear view of the whole platform.', 'Прозрачный контроль всей платформы.'),
        organizations: t('Every organization. One clear roster.', 'Все организации в едином реестре.'),
        plans: t('The right limits for every team.', 'Гибкие лимиты для каждой команды.'),
        adapters: t('Real problems. Reliable practice mirrors.', 'Реальные задачи. Надёжные зеркала.'),
        workers: t('Keep every hand-off in sync.', 'Синхронизация и фоновые задачи.'),
        health: t('Quietly reliable. Ready for the round.', 'Стабильная работа перед каждым раундом.'),
        users: t('Registered accounts in database.', 'Зарегистрированные пользователи в БД.'),
    };

    return (
        <div className="min-h-screen bg-[#F5F5F7] text-[#1D1D1F]">
            <Head title={t('Owner Administration — TeamForge', 'Админ-панель — TeamForge')} />
            <TopNav active="admin" />

            <main className="mx-auto max-w-[1200px] px-4 py-8 sm:px-6">
                {flash?.success && (
                    <div className="mb-5 rounded-2xl border border-[#248A3D]/20 bg-[#E8F6EC] px-4 py-2.5 text-[13px] font-medium text-[#248A3D]">
                        {flash.success}
                    </div>
                )}

                <div className="flex flex-wrap items-start justify-between gap-4">
                    <div>
                        <div className="text-[11px] font-semibold tracking-[0.06em] text-[#6E6E73] uppercase">
                            {t('PLATFORM / OWNER CONSOLE', 'ПЛАТФОРМА / КОНСОЛЬ ВЛАДЕЛЬЦА')}
                        </div>
                        <h1 className="mt-1 text-[34px] font-semibold tracking-tight text-[#1D1D1F]">
                            {headerTitle[activeTab]}
                        </h1>
                        <p className="mt-1 text-[14px] text-[#6E6E73]">
                            {t(
                                'Manage tenants, keep quotas fair and know that every service is ready.',
                                'Управляйте командами, квотами, пользователями и состоянием сервисов.',
                            )}
                        </p>
                    </div>
                    <span className="rounded-full border border-[#E5E5EA] bg-white px-4 py-1.5 text-[12px] font-medium text-[#0071E3]">
                        {t('Owner access', 'Доступ владельца')}
                    </span>
                </div>

                <div className="mt-7 grid gap-6 lg:grid-cols-12">
                    {/* Left Sidebar */}
                    <aside className="lg:col-span-3">
                        <div className="rounded-[24px] border border-[#E5E5EA] bg-white p-4">
                            <div className="px-3 py-2 text-[10px] font-semibold tracking-[0.06em] text-[#8E8E93] uppercase">
                                {t('ADMINISTRATION', 'АДМИНИСТРИРОВАНИЕ')}
                            </div>
                            <nav className="mt-1 space-y-1">
                                {sidebarItems.map((item) => (
                                    <button
                                        key={item.key}
                                        type="button"
                                        onClick={() => setActiveTab(item.key)}
                                        className={cn(
                                            'flex w-full cursor-pointer items-center rounded-xl px-3 py-2.5 text-left text-[13px] font-medium transition-colors',
                                            activeTab === item.key
                                                ? 'bg-[#E5F1FB] text-[#0071E3]'
                                                : 'text-[#1D1D1F] hover:bg-[#F5F5F7]',
                                        )}
                                    >
                                        {item.label}
                                    </button>
                                ))}
                            </nav>
                            <div className="mt-6 border-t border-[#F0F0F3] px-3 pt-4 text-[11px] text-[#8E8E93]">
                                <div>Production</div>
                                <div>TeamForge Cloud</div>
                            </div>
                        </div>
                    </aside>

                    {/* Main Console Area */}
                    <div className="space-y-6 lg:col-span-9">
                        {/* TAB: OVERVIEW (07) */}
                        {activeTab === 'overview' && (
                            <>
                                <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
                                    <StatCard
                                        label={t('Active workspaces', 'Активные команды')}
                                        value={metrics.active_workspaces}
                                        subtitle={t('+18 this month', '+18 за месяц')}
                                    />
                                    <StatCard
                                        label={t('Monthly contests', 'Контестов в месяц')}
                                        value={metrics.monthly_contests.toLocaleString()}
                                        subtitle={t('Across all cloud teams', 'По всем командам')}
                                    />
                                    <StatCard
                                        label="Cloud Free"
                                        value={metrics.cloud_free}
                                        subtitle={t('79% of active tenants', '79% активных')}
                                    />
                                    <StatCard
                                        label={t('Registered users', 'Пользователей в БД')}
                                        value={metrics.registered_users}
                                        subtitle={`${metrics.pro_campus} Pro / Campus`}
                                    />
                                </div>

                                <div className="flex flex-wrap items-center justify-between gap-3 rounded-[22px] border border-[#E5E5EA] bg-white px-6 py-4">
                                    <div>
                                        <div className="text-[14px] font-semibold">
                                            {t('All systems operational', 'Все системы работают штатно')}
                                        </div>
                                        <div className="mt-0.5 font-mono text-[11px] text-[#6E6E73]">
                                            Workers 8 / 8 healthy · Reverb 742 sockets · API adapter 98 ms median
                                        </div>
                                    </div>
                                    <div className="flex items-center gap-4 text-[12px] font-medium text-[#248A3D]">
                                        <span>● PostgreSQL</span>
                                        <span>● Laravel Reverb</span>
                                        <span>● Codeforces API</span>
                                    </div>
                                </div>
                            </>
                        )}

                        {/* TAB: OVERVIEW or ORGANIZATIONS (07 / 07A) */}
                        {(activeTab === 'overview' || activeTab === 'organizations') && (
                            <>
                                <div className="rounded-[24px] border border-[#E5E5EA] bg-white p-6">
                                    <div className="flex flex-wrap items-center justify-between gap-3">
                                        <h2 className="text-[20px] font-semibold">
                                            {activeTab === 'organizations'
                                                ? t('Organizations & Tenants', 'Организации и тенанты')
                                                : t('Teams & tenants', 'Команды и тенанты')}
                                        </h2>
                                        <PillButton
                                            onClick={() => setShowAddModal(true)}
                                            className="px-4 py-2 text-[12px]"
                                        >
                                            {t('Add workspace', 'Добавить команду')}
                                        </PillButton>
                                    </div>

                                    <div className="mt-4 flex flex-wrap items-center gap-3">
                                        <input
                                            type="text"
                                            value={search}
                                            onChange={(e) => setSearch(e.target.value)}
                                            placeholder={t('Search teams or universities...', 'Поиск команд или вузов...')}
                                            className="flex-1 rounded-xl bg-[#F5F5F7] px-4 py-2.5 text-[13px] outline-none"
                                        />
                                        <select
                                            value={tierFilter}
                                            onChange={(e) => setTierFilter(e.target.value)}
                                            className="cursor-pointer rounded-xl bg-[#F5F5F7] px-3.5 py-2.5 text-[12px] font-medium text-[#0071E3] outline-none"
                                        >
                                            <option value="all">{t('All tiers', 'Все тарифы')}</option>
                                            <option value="Cloud Free">Cloud Free</option>
                                            <option value="Pro">Pro</option>
                                            <option value="Campus">Campus</option>
                                        </select>
                                    </div>

                                    <div className="mt-4 overflow-x-auto">
                                        <table className="w-full min-w-[600px] text-left text-[13px]">
                                            <thead>
                                                <tr className="bg-[#F5F5F7] text-[11px] font-semibold text-[#6E6E73]">
                                                    <th className="rounded-l-xl px-4 py-2.5">{t('Workspace / university', 'Команда / вуз')}</th>
                                                    <th className="px-4 py-2.5">{t('Tier', 'Тариф')}</th>
                                                    <th className="px-4 py-2.5">{t('Contests / mo', 'Раунды / мес')}</th>
                                                    <th className="px-4 py-2.5">{t('Retention', 'Хранение')}</th>
                                                    <th className="px-4 py-2.5">{t('Feature flags', 'Функции')}</th>
                                                    <th className="rounded-r-xl px-4 py-2.5" />
                                                </tr>
                                            </thead>
                                            <tbody className="divide-y divide-[#F0F0F3]">
                                                {filteredTeams.map((tm) => (
                                                    <tr key={tm.id} className="hover:bg-[#FAFAFC]">
                                                        <td className="px-4 py-3.5 font-medium">
                                                            {tm.tag} · {tm.name}
                                                        </td>
                                                        <td className="px-4 py-3.5 text-[#0071E3]">{tm.tier}</td>
                                                        <td className="px-4 py-3.5 font-mono">
                                                            {tm.monthly_contests_used} / {tm.monthly_contest_limit}
                                                        </td>
                                                        <td className="px-4 py-3.5">{tm.retention_days} days</td>
                                                        <td className="px-4 py-3.5 text-[12px] text-[#6E6E73]">
                                                            {[
                                                                tm.ghost_match_enabled && 'Ghost',
                                                                tm.pdf_export_enabled && 'PDF',
                                                                tm.multi_tenancy_enabled && 'Multi-tenant',
                                                            ]
                                                                .filter(Boolean)
                                                                .join(' · ') || '—'}
                                                        </td>
                                                        <td className="px-4 py-3.5 text-right">
                                                            <button
                                                                type="button"
                                                                onClick={() => selectTeamForManage(tm)}
                                                                className="cursor-pointer font-medium text-[#0071E3] hover:underline"
                                                            >
                                                                {t('Manage', 'Управлять')}
                                                            </button>
                                                        </td>
                                                    </tr>
                                                ))}
                                            </tbody>
                                        </table>
                                    </div>
                                </div>

                                {activeTab === 'organizations' && (
                                    <div className="rounded-[24px] border border-[#E5E5EA] bg-white p-6">
                                        <h3 className="text-[18px] font-semibold">
                                            {t('Admission policies', 'Политика доступа')}
                                        </h3>
                                        <div className="mt-3 divide-y divide-[#F0F0F3]">
                                            <ToggleSwitch
                                                checked={admission.allow_owner_invitations}
                                                onChange={(v) => setAdmission({ ...admission, allow_owner_invitations: v })}
                                                label={t('Allow owner invitations', 'Разрешить приглашения владельцем')}
                                            />
                                            <ToggleSwitch
                                                checked={admission.require_verified_campus_domain}
                                                onChange={(v) => setAdmission({ ...admission, require_verified_campus_domain: v })}
                                                label={t('Require verified campus domain', 'Требовать подтверждённый домен вуза')}
                                            />
                                            <ToggleSwitch
                                                checked={admission.self_service_org_creation}
                                                onChange={(v) => setAdmission({ ...admission, self_service_org_creation: v })}
                                                label={t('Self-service organization creation', 'Самостоятельное создание организаций')}
                                            />
                                        </div>
                                        <div className="mt-4">
                                            <PillButton
                                                variant="soft"
                                                onClick={() => saveSetting('admission_policies', admission)}
                                                className="px-4 py-2 text-[12px]"
                                            >
                                                {t('Save access policy', 'Сохранить политику')}
                                            </PillButton>
                                        </div>
                                    </div>
                                )}
                            </>
                        )}

                        {/* Quota & Capabilities Editors (Overview + Plans & Quotas 07B) */}
                        {(activeTab === 'overview' || activeTab === 'plans') && selectedTeam && (
                            <div className="grid gap-6 md:grid-cols-2">
                                <div className="rounded-[24px] border border-[#E5E5EA] bg-white p-6">
                                    <h3 className="text-[18px] font-semibold">
                                        {selectedTeam.tag} / {t('Plan & quotas', 'Тариф и квоты')}
                                    </h3>

                                    <div className="mt-4 space-y-3">
                                        <div className="flex items-center justify-between gap-4">
                                            <span className="text-[13px] text-[#6E6E73]">
                                                {t('Subscription tier', 'Тариф')}
                                            </span>
                                            <select
                                                value={quotaTier}
                                                onChange={(e) => setQuotaTier(e.target.value as TeamRow['tier'])}
                                                className="w-40 cursor-pointer rounded-xl bg-[#F5F5F7] px-3 py-2 text-[13px] outline-none"
                                            >
                                                <option value="Community MIT">Community MIT</option>
                                                <option value="Cloud Free">Cloud Free</option>
                                                <option value="Pro">Pro</option>
                                                <option value="Campus">Campus</option>
                                            </select>
                                        </div>
                                        <div className="flex items-center justify-between gap-4">
                                            <span className="text-[13px] text-[#6E6E73]">
                                                {t('Monthly contest limit', 'Лимит раундов / мес')}
                                            </span>
                                            <input
                                                type="number"
                                                value={quotaLimit}
                                                onChange={(e) => setQuotaLimit(Number(e.target.value))}
                                                className="w-40 rounded-xl bg-[#F5F5F7] px-3 py-2 font-mono text-[13px] outline-none"
                                            />
                                        </div>
                                        <div className="flex items-center justify-between gap-4">
                                            <span className="text-[13px] text-[#6E6E73]">
                                                {t('Telemetry retention (days)', 'Хранение (дней)')}
                                            </span>
                                            <input
                                                type="number"
                                                value={quotaRetention}
                                                onChange={(e) => setQuotaRetention(Number(e.target.value))}
                                                className="w-40 rounded-xl bg-[#F5F5F7] px-3 py-2 font-mono text-[13px] outline-none"
                                            />
                                        </div>
                                    </div>

                                    <PillButton onClick={handleSaveQuota} className="mt-5 px-5 py-2 text-[12px]">
                                        {t('Save quota changes', 'Сохранить квоты')}
                                    </PillButton>
                                </div>

                                <div className="rounded-[24px] border border-[#E5E5EA] bg-white p-6">
                                    <h3 className="text-[18px] font-semibold">
                                        {t('Workspace capabilities', 'Возможности команды')}
                                    </h3>
                                    <div className="mt-3 divide-y divide-[#F0F0F3]">
                                        <ToggleSwitch
                                            checked={selectedTeam.ghost_match_enabled}
                                            onChange={(v) => handleToggleCapability('ghost_match_enabled', v)}
                                            label="Ghost Match"
                                        />
                                        <ToggleSwitch
                                            checked={selectedTeam.pdf_export_enabled}
                                            onChange={(v) => handleToggleCapability('pdf_export_enabled', v)}
                                            label={t('PDF Export', 'Экспорт PDF')}
                                        />
                                        <ToggleSwitch
                                            checked={selectedTeam.multi_tenancy_enabled}
                                            onChange={(v) => handleToggleCapability('multi_tenancy_enabled', v)}
                                            label={t('Multi-Tenancy', 'Мультитенантность')}
                                        />
                                    </div>
                                    <p className="mt-3 text-[11px] text-[#8E8E93]">
                                        {t(
                                            `Changes apply to ${selectedTeam.tag} immediately.`,
                                            `Изменения применяются к ${selectedTeam.tag} сразу.`,
                                        )}
                                    </p>
                                </div>
                            </div>
                        )}

                        {/* TAB: ADAPTERS (07C) */}
                        {activeTab === 'adapters' && (
                            <div className="space-y-6">
                                <div className="rounded-[24px] border border-[#E5E5EA] bg-white p-6">
                                    <h2 className="text-[20px] font-semibold">Codeforces & Adapters</h2>
                                    <div className="mt-4 divide-y divide-[#F0F0F3] text-[13px]">
                                        <div className="flex items-center justify-between py-3">
                                            <span className="font-medium">Codeforces API</span>
                                            <span className="font-mono text-[#6E6E73]">98 ms · 5 req/sec</span>
                                            <span className="font-medium text-[#248A3D]">● Healthy</span>
                                        </div>
                                        <div className="flex items-center justify-between py-3">
                                            <span className="font-medium">AtCoder Adapter</span>
                                            <span className="font-mono text-[#6E6E73]">143 ms · 1 req/sec</span>
                                            <span className="font-medium text-[#248A3D]">● Healthy</span>
                                        </div>
                                    </div>
                                    <div className="mt-4 rounded-xl bg-[#E8F6EC] p-4 text-[12px] text-[#248A3D]">
                                        <strong>Practice Mirror Only — No Rating Risk.</strong>{' '}
                                        {t(
                                            'Adapters import problem metadata only and never submit to rated contests.',
                                            'Адаптеры импортируют только условия и не отправляют посылки в рейтинговые контесты.',
                                        )}
                                    </div>
                                </div>

                                <div className="rounded-[24px] border border-[#E5E5EA] bg-white p-6">
                                    <h3 className="text-[18px] font-semibold">
                                        {t('Discovery & safeguards', 'Безопасность адаптеров')}
                                    </h3>
                                    <div className="mt-3 divide-y divide-[#F0F0F3]">
                                        <ToggleSwitch
                                            checked={adapters.scheduled_source_refresh}
                                            onChange={(v) => setAdapters({ ...adapters, scheduled_source_refresh: v })}
                                            label={t('Scheduled source refresh', 'Плановое обновление задач')}
                                        />
                                        <ToggleSwitch
                                            checked={adapters.enforce_practice_only_submissions}
                                            onChange={(v) => setAdapters({ ...adapters, enforce_practice_only_submissions: v })}
                                            label={t('Enforce practice-only submissions', 'Только тренировочные посылки')}
                                        />
                                        <ToggleSwitch
                                            checked={adapters.enable_atcoder_adapter}
                                            onChange={(v) => setAdapters({ ...adapters, enable_atcoder_adapter: v })}
                                            label={t('Enable AtCoder adapter', 'Включить адаптер AtCoder')}
                                        />
                                    </div>
                                    <PillButton
                                        variant="soft"
                                        onClick={() => saveSetting('adapter_settings', adapters)}
                                        className="mt-4 px-4 py-2 text-[12px]"
                                    >
                                        {t('Save adapter settings', 'Сохранить настройки')}
                                    </PillButton>
                                </div>
                            </div>
                        )}

                        {/* TAB: WORKERS (07D) */}
                        {activeTab === 'workers' && (
                            <div className="space-y-6">
                                <div className="rounded-[24px] border border-[#E5E5EA] bg-white p-6">
                                    <h2 className="text-[20px] font-semibold">Reverb & Workers</h2>
                                    <div className="mt-4 divide-y divide-[#F0F0F3] text-[13px]">
                                        <div className="flex items-center justify-between py-3">
                                            <span className="font-mono font-medium">default</span>
                                            <span className="font-mono text-[#6E6E73]">4 / 4 healthy · 124 jobs/min</span>
                                            <span className="text-[#248A3D]">● Running</span>
                                        </div>
                                        <div className="flex items-center justify-between py-3">
                                            <span className="font-mono font-medium">submissions</span>
                                            <span className="font-mono text-[#6E6E73]">2 / 2 healthy · 38 jobs/min</span>
                                            <span className="text-[#248A3D]">● Running</span>
                                        </div>
                                        <div className="flex items-center justify-between py-3">
                                            <span className="font-mono font-medium">telemetry</span>
                                            <span className="font-mono text-[#6E6E73]">2 / 2 healthy · 92 jobs/min</span>
                                            <span className="text-[#248A3D]">● Running</span>
                                        </div>
                                    </div>
                                </div>

                                <div className="rounded-[24px] border border-[#E5E5EA] bg-white p-6">
                                    <h3 className="text-[18px] font-semibold">
                                        {t('Recovery & access policy', 'Политика восстановления')}
                                    </h3>
                                    <div className="mt-3 divide-y divide-[#F0F0F3]">
                                        <ToggleSwitch
                                            checked={recovery.require_channel_authorization}
                                            onChange={(v) => setRecovery({ ...recovery, require_channel_authorization: v })}
                                            label={t('Require channel authorization', 'Авторизация WebSocket-каналов')}
                                        />
                                        <ToggleSwitch
                                            checked={recovery.restart_unhealthy_workers}
                                            onChange={(v) => setRecovery({ ...recovery, restart_unhealthy_workers: v })}
                                            label={t('Restart unhealthy workers', 'Автоперезапуск воркеров')}
                                        />
                                        <ToggleSwitch
                                            checked={recovery.pause_new_background_jobs}
                                            onChange={(v) => setRecovery({ ...recovery, pause_new_background_jobs: v })}
                                            label={t('Pause new background jobs', 'Приостановить фоновые задачи')}
                                        />
                                    </div>
                                    <PillButton
                                        variant="soft"
                                        onClick={() => saveSetting('recovery_policy', recovery)}
                                        className="mt-4 px-4 py-2 text-[12px]"
                                    >
                                        {t('Save recovery policy', 'Сохранить политику')}
                                    </PillButton>
                                </div>
                            </div>
                        )}

                        {/* TAB: SYSTEM HEALTH (07E) */}
                        {activeTab === 'health' && (
                            <div className="space-y-6">
                                <div className="rounded-[24px] border border-[#E5E5EA] bg-white p-6">
                                    <h2 className="text-[20px] font-semibold">System Health</h2>
                                    <div className="mt-4 divide-y divide-[#F0F0F3] text-[13px]">
                                        {[
                                            ['Application API', 'Laravel 13', '142 ms p95'],
                                            ['Database', 'PostgreSQL', '12 ms'],
                                            ['Broadcasts', 'Laravel Reverb', '42 ms'],
                                            ['Problem discovery', 'Codeforces API', '98 ms'],
                                        ].map(([svc, ver, lat]) => (
                                            <div key={svc} className="flex items-center justify-between py-3">
                                                <span className="font-medium">{svc}</span>
                                                <span className="text-[#6E6E73]">{ver}</span>
                                                <span className="font-mono">{lat}</span>
                                                <span className="font-medium text-[#248A3D]">● Operational</span>
                                            </div>
                                        ))}
                                    </div>
                                    <div className="mt-5 grid grid-cols-12 gap-1.5 sm:grid-cols-24">
                                        {Array.from({ length: 24 }, (_, i) => (
                                            <div key={i} className="h-5 rounded bg-[#28CD41]" />
                                        ))}
                                    </div>
                                </div>

                                <div className="rounded-[24px] border border-[#E5E5EA] bg-white p-6">
                                    <h3 className="text-[18px] font-semibold">
                                        {t('Alerts & maintenance', 'Уведомления и обслуживание')}
                                    </h3>
                                    <div className="mt-3 divide-y divide-[#F0F0F3]">
                                        <ToggleSwitch
                                            checked={alerts.notify_platform_owners}
                                            onChange={(v) => setAlerts({ ...alerts, notify_platform_owners: v })}
                                            label={t('Notify platform owners', 'Уведомлять владельцев')}
                                        />
                                        <ToggleSwitch
                                            checked={alerts.alert_on_latency_500ms}
                                            onChange={(v) => setAlerts({ ...alerts, alert_on_latency_500ms: v })}
                                            label={t('Alert on latency > 500 ms', 'Тревога при задержке > 500 мс')}
                                        />
                                        <ToggleSwitch
                                            checked={alerts.read_only_maintenance_mode}
                                            onChange={(v) => setAlerts({ ...alerts, read_only_maintenance_mode: v })}
                                            label={t('Read-only maintenance mode', 'Режим обслуживания (только чтение)')}
                                        />
                                    </div>
                                    <PillButton
                                        variant="soft"
                                        onClick={() => saveSetting('alerts_maintenance', alerts)}
                                        className="mt-4 px-4 py-2 text-[12px]"
                                    >
                                        {t('Save alert policy', 'Сохранить политику')}
                                    </PillButton>
                                </div>
                            </div>
                        )}

                        {/* TAB: REGISTERED USERS IN DATABASE */}
                        {activeTab === 'users' && (
                            <div className="rounded-[24px] border border-[#E5E5EA] bg-white p-6">
                                <div className="flex items-center justify-between">
                                    <h2 className="text-[20px] font-semibold">
                                        {t('Registered Users (PostgreSQL)', 'Пользователи в базе данных (PostgreSQL)')}
                                    </h2>
                                    <span className="font-mono text-[12px] text-[#6E6E73]">
                                        {users.length} {t('total', 'всего')}
                                    </span>
                                </div>

                                <div className="mt-4 overflow-x-auto">
                                    <table className="w-full min-w-[600px] text-left text-[13px]">
                                        <thead>
                                            <tr className="bg-[#F5F5F7] text-[11px] font-semibold text-[#6E6E73]">
                                                <th className="rounded-l-xl px-4 py-2.5">{t('Name', 'Имя')}</th>
                                                <th className="px-4 py-2.5">Email</th>
                                                <th className="px-4 py-2.5">Codeforces</th>
                                                <th className="px-4 py-2.5">{t('Role', 'Роль')}</th>
                                                <th className="rounded-r-xl px-4 py-2.5" />
                                            </tr>
                                        </thead>
                                        <tbody className="divide-y divide-[#F0F0F3]">
                                            {users.map((u) => (
                                                <tr key={u.id}>
                                                    <td className="px-4 py-3 font-medium">{u.name}</td>
                                                    <td className="px-4 py-3 font-mono text-[12px] text-[#6E6E73]">
                                                        {u.email}
                                                    </td>
                                                    <td className="px-4 py-3 font-mono text-[12px]">
                                                        {u.codeforces_handle || '—'}
                                                    </td>
                                                    <td className="px-4 py-3">
                                                        <select
                                                            value={u.role}
                                                            onChange={(e) =>
                                                                router.patch(
                                                                    `/admin/users/${u.id}/role`,
                                                                    { role: e.target.value },
                                                                    { preserveScroll: true },
                                                                )
                                                            }
                                                            className="cursor-pointer rounded-lg bg-[#F5F5F7] px-2.5 py-1 text-[12px] font-medium outline-none"
                                                        >
                                                            <option value="owner">owner</option>
                                                            <option value="admin">admin</option>
                                                            <option value="member">member</option>
                                                        </select>
                                                    </td>
                                                    <td className="px-4 py-3 text-right">
                                                        <button
                                                            type="button"
                                                            onClick={() =>
                                                                router.delete(`/admin/users/${u.id}`, {
                                                                    preserveScroll: true,
                                                                })
                                                            }
                                                            className="cursor-pointer text-[12px] font-medium text-[#D70015] hover:underline"
                                                        >
                                                            {t('Remove', 'Удалить')}
                                                        </button>
                                                    </td>
                                                </tr>
                                            ))}
                                        </tbody>
                                    </table>
                                </div>
                            </div>
                        )}
                    </div>
                </div>

                {/* Add Workspace Modal */}
                {showAddModal && (
                    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/30 p-4 backdrop-blur-xs">
                        <form
                            onSubmit={handleAddTenant}
                            className="w-full max-w-[440px] rounded-[24px] bg-white p-6 shadow-xl"
                        >
                            <h3 className="text-[20px] font-semibold">
                                {t('Add workspace / tenant', 'Добавить команду в БД')}
                            </h3>
                            <div className="mt-4 space-y-3">
                                <input
                                    type="text"
                                    required
                                    placeholder={t('Organization name', 'Название организации')}
                                    value={addTenantForm.data.name}
                                    onChange={(e) => addTenantForm.setData('name', e.target.value)}
                                    className="w-full rounded-xl bg-[#F5F5F7] px-3.5 py-2.5 text-[14px] outline-none"
                                />
                                <input
                                    type="text"
                                    required
                                    placeholder={t('Tag (e.g. MSU)', 'Тег (например, MSU)')}
                                    value={addTenantForm.data.tag}
                                    onChange={(e) => addTenantForm.setData('tag', e.target.value)}
                                    className="w-full rounded-xl bg-[#F5F5F7] px-3.5 py-2.5 font-mono text-[14px] uppercase outline-none"
                                />
                                <div className="grid grid-cols-2 gap-3">
                                    <select
                                        value={addTenantForm.data.type}
                                        onChange={(e) => addTenantForm.setData('type', e.target.value)}
                                        className="rounded-xl bg-[#F5F5F7] px-3 py-2.5 text-[13px] outline-none"
                                    >
                                        <option value="Team">Team</option>
                                        <option value="University">University</option>
                                    </select>
                                    <select
                                        value={addTenantForm.data.tier}
                                        onChange={(e) => addTenantForm.setData('tier', e.target.value)}
                                        className="rounded-xl bg-[#F5F5F7] px-3 py-2.5 text-[13px] outline-none"
                                    >
                                        <option value="Cloud Free">Cloud Free</option>
                                        <option value="Pro">Pro</option>
                                        <option value="Campus">Campus</option>
                                    </select>
                                </div>
                            </div>
                            <div className="mt-6 flex justify-end gap-2">
                                <PillButton
                                    type="button"
                                    variant="secondary"
                                    onClick={() => setShowAddModal(false)}
                                >
                                    {t('Cancel', 'Отмена')}
                                </PillButton>
                                <PillButton type="submit" disabled={addTenantForm.processing}>
                                    {t('Create', 'Создать')}
                                </PillButton>
                            </div>
                        </form>
                    </div>
                )}
            </main>
        </div>
    );
}
