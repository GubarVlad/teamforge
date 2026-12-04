import React from 'react';
import { Head, Link, useForm } from '@inertiajs/react';
import { TopNav } from '@/components/teamforge/TopNav';
import { PillButton } from '@/components/teamforge/Foundations';
import { useLocale } from '@/lib/i18n';

export default function Register() {
    const { locale, t } = useLocale();
    const { data, setData, post, processing, errors } = useForm({
        name: '',
        email: '',
        codeforces_handle: '',
        atcoder_handle: '',
        password: '',
        password_confirmation: '',
        locale,
    });

    const submit = (e: React.FormEvent) => {
        e.preventDefault();
        post('/register');
    };

    return (
        <div className="min-h-screen bg-[#F5F5F7] text-[#1D1D1F]">
            <Head title={t('Create account — TeamForge', 'Регистрация — TeamForge')} />
            <TopNav isLanding />

            <main className="mx-auto flex max-w-[480px] flex-col px-4 py-12">
                <div className="rounded-[24px] border border-[#E5E5EA] bg-white p-8 shadow-xs">
                    <div className="text-[11px] font-semibold tracking-[0.06em] text-[#6E6E73] uppercase">
                        TEAMFORGE / {t('REGISTER', 'РЕГИСТРАЦИЯ')}
                    </div>
                    <h1 className="mt-2 text-[28px] font-semibold tracking-tight text-[#1D1D1F]">
                        {t('Create your competitor profile.', 'Создайте профиль участника.')}
                    </h1>
                    <p className="mt-1.5 text-[14px] text-[#6E6E73]">
                        {t(
                            'Your account is saved to the database with your practice handles.',
                            'Аккаунт и ваши хендлы сохраняются в базу данных.',
                        )}
                    </p>

                    <form onSubmit={submit} className="mt-6 space-y-4">
                        <div>
                            <label className="block text-[12px] font-medium text-[#6E6E73]">
                                {t('Full name', 'Имя и фамилия')}
                            </label>
                            <input
                                type="text"
                                required
                                value={data.name}
                                onChange={(e) => setData('name', e.target.value)}
                                placeholder="Alex Chen"
                                className="mt-1.5 w-full rounded-xl border border-[#E5E5EA] bg-[#F5F5F7] px-3.5 py-2.5 text-[14px] text-[#1D1D1F] outline-none focus:border-[#0071E3] focus:bg-white"
                            />
                            {errors.name && (
                                <p className="mt-1 text-[12px] text-[#D70015]">{errors.name}</p>
                            )}
                        </div>

                        <div>
                            <label className="block text-[12px] font-medium text-[#6E6E73]">
                                Email
                            </label>
                            <input
                                type="email"
                                required
                                value={data.email}
                                onChange={(e) => setData('email', e.target.value)}
                                placeholder="competitor@university.edu"
                                className="mt-1.5 w-full rounded-xl border border-[#E5E5EA] bg-[#F5F5F7] px-3.5 py-2.5 text-[14px] text-[#1D1D1F] outline-none focus:border-[#0071E3] focus:bg-white"
                            />
                            {errors.email && (
                                <p className="mt-1 text-[12px] text-[#D70015]">{errors.email}</p>
                            )}
                        </div>

                        <div className="grid grid-cols-2 gap-3">
                            <div>
                                <label className="block text-[12px] font-medium text-[#6E6E73]">
                                    Codeforces Handle
                                </label>
                                <input
                                    type="text"
                                    value={data.codeforces_handle}
                                    onChange={(e) => setData('codeforces_handle', e.target.value)}
                                    placeholder="alex_c"
                                    className="mt-1.5 w-full rounded-xl border border-[#E5E5EA] bg-[#F5F5F7] px-3.5 py-2.5 font-mono text-[13px] text-[#1D1D1F] outline-none focus:border-[#0071E3] focus:bg-white"
                                />
                            </div>
                            <div>
                                <label className="block text-[12px] font-medium text-[#6E6E73]">
                                    AtCoder Handle
                                </label>
                                <input
                                    type="text"
                                    value={data.atcoder_handle}
                                    onChange={(e) => setData('atcoder_handle', e.target.value)}
                                    placeholder="alex_chen"
                                    className="mt-1.5 w-full rounded-xl border border-[#E5E5EA] bg-[#F5F5F7] px-3.5 py-2.5 font-mono text-[13px] text-[#1D1D1F] outline-none focus:border-[#0071E3] focus:bg-white"
                                />
                            </div>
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

                        <div>
                            <label className="block text-[12px] font-medium text-[#6E6E73]">
                                {t('Confirm password', 'Подтвердите пароль')}
                            </label>
                            <input
                                type="password"
                                required
                                value={data.password_confirmation}
                                onChange={(e) => setData('password_confirmation', e.target.value)}
                                placeholder="••••••••"
                                className="mt-1.5 w-full rounded-xl border border-[#E5E5EA] bg-[#F5F5F7] px-3.5 py-2.5 text-[14px] text-[#1D1D1F] outline-none focus:border-[#0071E3] focus:bg-white"
                            />
                        </div>

                        <PillButton type="submit" disabled={processing} className="w-full py-3">
                            {processing ? t('Creating account...', 'Создание...') : t('Create account', 'Зарегистрироваться')}
                        </PillButton>
                    </form>

                    <div className="mt-6 border-t border-[#F0F0F3] pt-4 text-center text-[13px] text-[#6E6E73]">
                        {t('Already have an account?', 'Уже есть аккаунт?')}{' '}
                        <Link href="/login" className="font-medium text-[#0071E3] hover:underline">
                            {t('Sign in', 'Войти')}
                        </Link>
                    </div>
                </div>
            </main>
        </div>
    );
}
