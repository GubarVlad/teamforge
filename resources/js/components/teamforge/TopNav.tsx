import React, { useState } from 'react';
import { Link, router, usePage } from '@inertiajs/react';
import { ChevronDown, LogOut, Plus, Smartphone, User as UserIcon, Users } from 'lucide-react';
import { useLocale } from '@/lib/i18n';
import { cn } from '@/lib/utils';

export function TopNav({
    active,
    isLanding = false,
}: {
    active?: 'overview' | 'workspace' | 'team' | 'analytics' | 'admin' | 'mobile' | 'profile';
    isLanding?: boolean;
}) {
    const { locale, t, switchLocale } = useLocale();
    const { auth } = usePage<{ auth: { user?: { id: number; name: string; role?: string } | null } }>().props;
    const [menuOpen, setMenuOpen] = useState(false);

    const userFirstName = auth?.user?.name ? auth.user.name.split(' ')[0] : null;

    const canAccessAdmin = auth?.user?.role === 'owner' || auth?.user?.role === 'admin';

    const navItems = [
        { key: 'workspace', href: '/workspace', label: t('Workspace', 'Рабочая зона') },
        { key: 'team', href: '/team', label: t('Team & Rating', 'Команда и рейтинг') },
        { key: 'analytics', href: '/analytics', label: t('Analytics', 'Аналитика') },
        { key: 'admin', href: '/admin', label: t('Admin', 'Админ') },
        { key: 'mobile', href: '/mobile', label: t('Mobile', 'Трекер') },
    ].filter((item) => item.key !== 'admin' || canAccessAdmin);

    return (
        <header className="sticky top-0 z-40 border-b border-[#E5E5EA] bg-white/90 backdrop-blur-md">
            <div className="mx-auto flex h-16 max-w-[1200px] items-center justify-between px-4 sm:px-6">
                <Link
                    href="/"
                    className="text-[18px] font-semibold tracking-tight text-[#1D1D1F] transition-opacity hover:opacity-80"
                >
                    TeamForge
                </Link>

                <nav className="hidden items-center gap-7 md:flex">
                    {navItems.map((item) => (
                        <Link
                            key={item.key}
                            href={item.href}
                            className={cn(
                                'text-[13px] font-medium transition-colors',
                                active === item.key
                                    ? 'text-[#0071E3]'
                                    : 'text-[#6E6E73] hover:text-[#1D1D1F]',
                            )}
                        >
                            {item.label}
                        </Link>
                    ))}
                </nav>

                <div className="flex items-center gap-2.5">
                    {/* Language Switcher EN / RU */}
                    <div className="inline-flex items-center rounded-full border border-[#E5E5EA] bg-[#F5F5F7] p-0.5 text-[11px] font-semibold">
                        <button
                            type="button"
                            onClick={() => switchLocale('en')}
                            className={cn(
                                'cursor-pointer rounded-full px-2.5 py-1 transition-all',
                                locale === 'en'
                                    ? 'bg-white text-[#1D1D1F] shadow-xs'
                                    : 'text-[#6E6E73] hover:text-[#1D1D1F]',
                            )}
                        >
                            EN
                        </button>
                        <button
                            type="button"
                            onClick={() => switchLocale('ru')}
                            className={cn(
                                'cursor-pointer rounded-full px-2.5 py-1 transition-all',
                                locale === 'ru'
                                    ? 'bg-white text-[#1D1D1F] shadow-xs'
                                    : 'text-[#6E6E73] hover:text-[#1D1D1F]',
                            )}
                        >
                            RU
                        </button>
                    </div>

                    {!auth?.user ? (
                        <div className="flex items-center gap-2">
                            <Link
                                href="/login"
                                className="rounded-full px-3.5 py-1.5 text-[13px] font-medium text-[#1D1D1F] hover:bg-[#F5F5F7]"
                            >
                                {t('Sign in', 'Войти')}
                            </Link>
                            <Link
                                href="/register"
                                className="inline-flex items-center rounded-full bg-[#0071E3] px-4 py-1.5 text-[13px] font-medium text-white transition-colors hover:bg-[#0062C4]"
                            >
                                {t('Register', 'Регистрация')}
                            </Link>
                        </div>
                    ) : (
                        <div className="relative">
                            <button
                                type="button"
                                onClick={() => setMenuOpen((prev) => !prev)}
                                className="inline-flex cursor-pointer items-center gap-1.5 rounded-full bg-[#0071E3] px-4 py-1.5 text-[13px] font-medium text-white transition-colors hover:bg-[#0062C4]"
                            >
                                <span>NORTH / {userFirstName}</span>
                                <ChevronDown className="size-3.5 opacity-80" />
                            </button>

                            {menuOpen && (
                                <>
                                    <div
                                        className="fixed inset-0 z-40"
                                        onClick={() => setMenuOpen(false)}
                                    />
                                    <div className="absolute right-0 z-50 mt-2 w-60 rounded-2xl border border-[#E5E5EA] bg-white p-1.5 shadow-lg">
                                        <div className="px-3 py-2 text-[11px] font-medium text-[#6E6E73]">
                                            {auth?.user
                                                ? auth.user.email
                                                : t('Demo Workspace Session', 'Демо-сессия')}
                                        </div>
                                        <Link
                                            href="/profile"
                                            onClick={() => setMenuOpen(false)}
                                            className="flex items-center gap-2.5 rounded-xl px-3 py-2 text-[13px] text-[#1D1D1F] hover:bg-[#F5F5F7]"
                                        >
                                            <UserIcon className="size-4 text-[#6E6E73]" />
                                            {t('Profile & Preferences', 'Профиль и настройки')}
                                        </Link>
                                        <Link
                                            href="/rooms/create"
                                            onClick={() => setMenuOpen(false)}
                                            className="flex items-center gap-2.5 rounded-xl px-3 py-2 text-[13px] text-[#1D1D1F] hover:bg-[#F5F5F7]"
                                        >
                                            <Plus className="size-4 text-[#6E6E73]" />
                                            {t('Create Practice Room', 'Создать комнату')}
                                        </Link>
                                        <Link
                                            href="/team/create"
                                            onClick={() => setMenuOpen(false)}
                                            className="flex items-center gap-2.5 rounded-xl px-3 py-2 text-[13px] text-[#1D1D1F] hover:bg-[#F5F5F7]"
                                        >
                                            <Users className="size-4 text-[#6E6E73]" />
                                            {t('Create / Manage Team', 'Создать команду')}
                                        </Link>
                                        <Link
                                            href="/mobile"
                                            onClick={() => setMenuOpen(false)}
                                            className="flex items-center gap-2.5 rounded-xl px-3 py-2 text-[13px] text-[#1D1D1F] hover:bg-[#F5F5F7]"
                                        >
                                            <Smartphone className="size-4 text-[#6E6E73]" />
                                            {t('Mobile Queue Companion', 'Мобильный трекер')}
                                        </Link>
                                        <div className="my-1 border-t border-[#E5E5EA]" />
                                        {auth?.user ? (
                                            <button
                                                type="button"
                                                onClick={() => router.post('/logout')}
                                                className="flex w-full cursor-pointer items-center gap-2.5 rounded-xl px-3 py-2 text-[13px] text-[#D70015] hover:bg-[#FFECEE]"
                                            >
                                                <LogOut className="size-4" />
                                                {t('Sign out', 'Выйти')}
                                            </button>
                                        ) : (
                                            <div className="flex flex-col gap-1 p-1">
                                                <Link
                                                    href="/login"
                                                    onClick={() => setMenuOpen(false)}
                                                    className="rounded-xl px-3 py-2 text-[13px] font-medium text-[#0071E3] hover:bg-[#E5F1FB]"
                                                >
                                                    {t('Sign in', 'Войти')}
                                                </Link>
                                                <Link
                                                    href="/register"
                                                    onClick={() => setMenuOpen(false)}
                                                    className="rounded-xl px-3 py-2 text-[13px] font-medium text-[#1D1D1F] hover:bg-[#F5F5F7]"
                                                >
                                                    {t('Create account', 'Регистрация')}
                                                </Link>
                                            </div>
                                        )}
                                    </div>
                                </>
                            )}
                        </div>
                    )}
                </div>
            </div>

            {/* Mobile bottom-strip navigation for smaller screens */}
            <div className="flex items-center gap-4 overflow-x-auto border-t border-[#F0F0F3] px-4 py-2 md:hidden">
                {navItems.map((item) => (
                    <Link
                        key={item.key}
                        href={item.href}
                        className={cn(
                            'whitespace-nowrap text-[12px] font-medium',
                            active === item.key ? 'text-[#0071E3]' : 'text-[#6E6E73]',
                        )}
                    >
                        {item.label}
                    </Link>
                ))}
            </div>
        </header>
    );
}
