import React from 'react';
import { Head, Link, useForm } from '@inertiajs/react';
import { TopNav } from '@/components/teamforge/TopNav';
import { PillButton } from '@/components/teamforge/Foundations';
import { useLocale } from '@/lib/i18n';

export default function Login({ status }: { status?: string }) {
    const { t } = useLocale();
    const { data, setData, post, processing, errors } = useForm({
        email: '',
        password: '',
        remember: true,
    });

    const submit = (e: React.FormEvent) => {
        e.preventDefault();
        post('/login');
    };

    const fillDemo = () => {
        setData({
            email: 'alex@teamforge.app',
            password: 'password',
            remember: true,
        });
    };

    return (
        <div className="min-h-screen bg-[#F5F5F7] text-[#1D1D1F]">
            <Head title={t('Sign in — TeamForge', 'Вход — TeamForge')} />
            <TopNav isLanding />

            <main className="mx-auto flex max-w-[440px] flex-col px-4 py-16">
                <div className="rounded-[24px] border border-[#E5E5EA] bg-white p-8 shadow-xs">
                    <div className="text-[11px] font-semibold tracking-[0.06em] text-[#6E6E73] uppercase">
                        TEAMFORGE / {t('SIGN IN', 'ВХОД')}
                    </div>
                    <h1 className="mt-2 text-[28px] font-semibold tracking-tight text-[#1D1D1F]">
                        {t('Welcome back.', 'С возвращением.')}
                    </h1>
                    <p className="mt-1.5 text-[14px] text-[#6E6E73]">
                        {t(
                            'Sign in to sync your handles, teams and live queue.',
                            'Войдите, чтобы синхронизировать хендлы, команду и очередь к ПК.',
                        )}
                    </p>

                    {status && (
                        <div className="mt-4 rounded-xl bg-[#E8F6EC] px-4 py-2.5 text-[13px] font-medium text-[#248A3D]">
                            {status}
                        </div>
                    )}

                    <form onSubmit={submit} className="mt-6 space-y-4">
                        <div>
                            <label className="block text-[12px] font-medium text-[#6E6E73]">
                                Email
                            </label>
                            <input
                                type="email"
                                required
                                value={data.email}
                                onChange={(e) => setData('email', e.target.value)}
                                placeholder="alex@teamforge.app"
                                className="mt-1.5 w-full rounded-xl border border-[#E5E5EA] bg-[#F5F5F7] px-3.5 py-2.5 text-[14px] text-[#1D1D1F] outline-none focus:border-[#0071E3] focus:bg-white"
                            />
                            {errors.email && (
                                <p className="mt-1 text-[12px] text-[#D70015]">{errors.email}</p>
                            )}
                        </div>

                        <div>
                            <label className="block text-[12px] font-medium text-[#6E6E73]">
                                {t('Password', 'Пароль')}
                            </label>
                            <input
                                type="password"
                                required
                                value={data.password}
                                onChange={(e) => setData('password', e.target.value)}
                                placeholder="••••••••"
                                className="mt-1.5 w-full rounded-xl border border-[#E5E5EA] bg-[#F5F5F7] px-3.5 py-2.5 text-[14px] text-[#1D1D1F] outline-none focus:border-[#0071E3] focus:bg-white"
                            />
                            {errors.password && (
                                <p className="mt-1 text-[12px] text-[#D70015]">{errors.password}</p>
                            )}
                        </div>

                        <div className="flex items-center justify-between pt-1">
                            <label className="flex items-center gap-2 text-[13px] text-[#6E6E73]">
                                <input
                                    type="checkbox"
                                    checked={data.remember}
                                    onChange={(e) => setData('remember', e.target.checked)}
                                    className="rounded border-[#D2D2D7]"
                                />
                                {t('Remember me', 'Запомнить меня')}
                            </label>
                            <button
                                type="button"
                                onClick={fillDemo}
                                className="cursor-pointer text-[12px] font-medium text-[#0071E3] hover:underline"
                            >
                                {t('Fill demo (Alex)', 'Демо-аккаунт (Alex)')}
                            </button>
                        </div>

                        <PillButton type="submit" disabled={processing} className="w-full py-3">
                            {processing ? t('Signing in...', 'Вход...') : t('Sign in', 'Войти')}
                        </PillButton>
                    </form>

                    <div className="mt-6 border-t border-[#F0F0F3] pt-4 text-center text-[13px] text-[#6E6E73]">
                        {t('New to TeamForge?', 'Впервые в TeamForge?')}{' '}
                        <Link href="/register" className="font-medium text-[#0071E3] hover:underline">
                            {t('Create an account', 'Зарегистрироваться')}
                        </Link>
                    </div>
                </div>
            </main>
        </div>
    );
}
