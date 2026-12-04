import React from 'react';
import { Head, Link } from '@inertiajs/react';
import { TopNav } from '@/components/teamforge/TopNav';
import { PillButton, StatCard } from '@/components/teamforge/Foundations';
import { useLocale } from '@/lib/i18n';

export default function DrillAdvisor() {
    const { t } = useLocale();

    const bottlenecks = [
        {
            num: '01',
            title: t('Graphs / Shortest Paths', 'Графы / Кратчайшие пути'),
            desc: t(
                '6 of 9 attempts hit WA after 25+ minutes. Median debug time: 18:40.',
                '6 из 9 попыток получили WA после 25+ минут. Медиана отладки: 18:40.',
            ),
            rule: t('Rule: late WA in ≥ 3 rounds', 'Правило: поздний WA в ≥ 3 раундах'),
            tone: 'text-[#B25000]',
        },
        {
            num: '02',
            title: t('Hard implementation hand-offs', 'Передача сложных реализаций'),
            desc: t(
                '4 of 6 hard tasks had an empty keyboard queue. 08:10 average stall.',
                '4 из 6 сложных задач сопровождались пустой очередью. Средний простой 08:10.',
            ),
            rule: t('Rule: repeated queue-empty windows', 'Правило: повторные простои очереди'),
            tone: 'text-[#B25000]',
        },
        {
            num: '03',
            title: t('DP boundary cases', 'Граничные случаи в ДП'),
            desc: t(
                '5 of 11 attempts failed on initialization or small inputs.',
                '5 из 11 попыток падали на инициализации или малых тестах.',
            ),
            rule: t('Rule: recurring edge-case resubmissions', 'Правило: повторные ошибки границ'),
            tone: 'text-[#6E6E73]',
        },
    ];

    const drills = [
        {
            priority: 'PRIORITY 01 / GRAPHS',
            title: t('Shortest paths, fewer reruns.', 'Кратчайшие пути без лишних WA.'),
            sub: t('Debug together before the next late WA.', 'Разберите графы до следующего позднего WA.'),
            set: 'CF 20C · CF 449B',
            meta: t('2 problems · 1800–2000', '2 задачи · 1800–2000'),
            duration: '03:00:00',
            target: t('Target: debug < 12 min; no late WA', 'Цель: отладка < 12 мин; без поздних WA'),
            primary: true,
            href: '/rooms/create?name=NORTH+%C2%B7+Shortest+paths+lab&problems=20C,449B&tags=Graphs,Shortest+paths',
        },
        {
            priority: 'PRIORITY 02 / HAND-OFFS',
            title: t('Keep the next slot ready.', 'Готовьте следующий слот.'),
            sub: t('Turn paper planning into a smooth queue.', 'Превратите бумажный план в быструю передачу ПК.'),
            set: 'CF 339D · CF 706D',
            meta: t('2 implementation problems', '2 задачи на реализацию'),
            duration: '01:00:00',
            target: t('Target: stalls < 3 min; fair slot share', 'Цель: простои < 3 мин; равная доля ПК'),
            primary: false,
            href: '/rooms/create?name=NORTH+%C2%B7+Hand-off+sprint&problems=339D,706D&tags=Data+structures',
        },
        {
            priority: 'PRIORITY 03 / DP',
            title: t('Test the smallest case first.', 'Проверяйте малые тесты сразу.'),
            sub: t('Build a shared boundary-case checklist.', 'Соберите общий чек-лист граничных случаев.'),
            set: 'CF 455A · CF 474D · CF 189A',
            meta: t('3 dynamic programming problems', '3 задачи на динамику'),
            duration: '01:15:00',
            target: t('Target: first-submit AC on 2 / 3', 'Цель: AC с первой попытки на 2 / 3'),
            primary: false,
            href: '/rooms/create?name=NORTH+%C2%B7+DP+boundary+drill&problems=455A,474D,189A&tags=DP',
        },
    ];

    return (
        <div className="min-h-screen bg-[#F5F5F7] text-[#1D1D1F]">
            <Head title={t('Smart Weakness Drill Advisor — TeamForge', 'Советник тренировок — TeamForge')} />
            <TopNav active="analytics" />

            <main className="mx-auto max-w-[1120px] px-4 py-8 sm:px-6">
                <div className="flex flex-wrap items-start justify-between gap-4">
                    <div>
                        <div className="text-[11px] font-semibold tracking-[0.06em] text-[#6E6E73] uppercase">
                            NORTH / {t('TEAM DRILL ADVISOR', 'СОВЕТНИК ТРЕНИРОВОК')}
                        </div>
                        <h1 className="mt-1 text-[34px] font-semibold tracking-tight text-[#1D1D1F]">
                            {t('Find the pattern. Train past it.', 'Найдите паттерн. Закройте слабое место.')}
                        </h1>
                        <p className="mt-1 text-[14px] text-[#6E6E73]">
                            {t(
                                "A practical next step, grounded in your team's shared practice history.",
                                'Практические рекомендации на основе истории ваших командных раундов.',
                            )}
                        </p>
                    </div>
                    <Link href="/analytics">
                        <PillButton variant="secondary" className="px-4 py-2 text-[12px]">
                            {t('Back to Telemetry', 'К телеметрии')}
                        </PillButton>
                    </Link>
                </div>

                {/* Smart Analysis Banner */}
                <div className="mt-6 flex flex-wrap items-center justify-between gap-4 rounded-2xl bg-[#EEF0FF] px-5 py-4">
                    <div>
                        <div className="text-[14px] font-semibold text-[#5E5CE6]">
                            {t('Smart Analysis (AI + Rules)', 'Умный анализ (AI + Правила)')}
                        </div>
                        <div className="text-[12px] text-[#6E6E73]">
                            {t(
                                'Rules are always active. Optional AI explains the findings; recommendations work without it.',
                                'Правила работают всегда. AI дополняет объяснения, но не является обязательным.',
                            )}
                        </div>
                    </div>
                    <span className="rounded-full bg-white px-3.5 py-1.5 text-[11px] font-semibold text-[#5E5CE6]">
                        {t('Rules active · AI optional', 'Правила активны · AI опционально')}
                    </span>
                </div>

                {/* 4 KPI Cards */}
                <div className="mt-6 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
                    <StatCard
                        label={t('Rounds analyzed', 'Раундов проанализировано')}
                        value={12}
                        subtitle={t('Last 90 days · 36 teammate sessions', 'За 90 дней · 36 сессий')}
                    />
                    <StatCard
                        label={t('Flagged patterns', 'Найдено паттернов')}
                        value={3}
                        subtitle={t('Recurring across multiple rounds', 'Повторяются в нескольких раундах')}
                    />
                    <StatCard
                        label={t('Top opportunity', 'Главная точка роста')}
                        value={t('Graphs', 'Графы')}
                        subtitle={t('Shortest paths · debugging pace', 'Кратчайшие пути · темп отладки')}
                    />
                    <StatCard
                        label={t('Evidence quality', 'Надёжность данных')}
                        value={t('High', 'Высокая')}
                        subtitle={t('9 graph attempts across 6 rounds', '9 попыток в 6 раундах')}
                    />
                </div>

                {/* Bottlenecks */}
                <div className="mt-6 rounded-[24px] border border-[#E5E5EA] bg-white p-6">
                    <div className="flex items-center justify-between">
                        <h2 className="text-[18px] font-semibold text-[#1D1D1F]">
                            {t('The bottlenecks worth solving together.', 'Узкие места, которые стоит проработать вместе.')}
                        </h2>
                        <Link href="/analytics" className="text-[12px] font-medium text-[#0071E3] hover:underline">
                            {t('View supporting rounds', 'Смотреть раунды')}
                        </Link>
                    </div>

                    <div className="mt-4 space-y-3">
                        {bottlenecks.map((b) => (
                            <div
                                key={b.num}
                                className="flex flex-wrap items-center justify-between gap-4 rounded-2xl bg-[#F5F5F7] px-5 py-4"
                            >
                                <div className="flex items-start gap-4">
                                    <span className="font-mono text-[14px] font-semibold text-[#B25000]">
                                        {b.num}
                                    </span>
                                    <div>
                                        <div className="text-[14px] font-semibold text-[#1D1D1F]">
                                            {b.title}
                                        </div>
                                        <div className="mt-0.5 text-[12px] text-[#6E6E73]">{b.desc}</div>
                                    </div>
                                </div>
                                <span className={`text-[11px] font-medium ${b.tone}`}>{b.rule}</span>
                            </div>
                        ))}
                    </div>
                </div>

                {/* Recommended Joint Drills */}
                <h2 className="mt-8 text-[22px] font-semibold text-[#1D1D1F]">
                    {t('Recommended Joint Drills', 'Рекомендуемые командные тренировки')}
                </h2>
                <div className="mt-4 grid gap-5 md:grid-cols-3">
                    {drills.map((d) => (
                        <div
                            key={d.priority}
                            className="flex flex-col justify-between rounded-[24px] border border-[#E5E5EA] bg-white p-6"
                        >
                            <div>
                                <div className="text-[10px] font-semibold tracking-[0.06em] text-[#0071E3] uppercase">
                                    {d.priority}
                                </div>
                                <h3 className="mt-2 text-[20px] font-semibold text-[#1D1D1F]">
                                    {d.title}
                                </h3>
                                <p className="mt-1.5 text-[13px] text-[#6E6E73]">{d.sub}</p>

                                <div className="mt-4 rounded-xl bg-[#F5F5F7] p-3.5">
                                    <div className="font-mono text-[12px] font-medium text-[#1D1D1F]">
                                        {d.set}
                                    </div>
                                    <div className="mt-1 text-[11px] text-[#6E6E73]">{d.meta}</div>
                                </div>

                                <div className="mt-5 font-mono text-[28px] font-semibold text-[#1D1D1F]">
                                    {d.duration}
                                </div>
                                <div className="mt-1 text-[12px] font-medium text-[#248A3D]">
                                    {d.target}
                                </div>
                            </div>

                            <div className="mt-5">
                                <Link href={d.href}>
                                    <PillButton
                                        variant={d.primary ? 'primary' : 'soft'}
                                        className="w-full"
                                    >
                                        {t('Create Drill Room', 'Создать комнату')}
                                    </PillButton>
                                </Link>
                            </div>
                        </div>
                    ))}
                </div>
            </main>
        </div>
    );
}
