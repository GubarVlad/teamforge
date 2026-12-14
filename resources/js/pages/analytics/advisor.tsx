import { Head, Link } from '@inertiajs/react';
import { TopNav } from '@/components/teamforge/TopNav';
import { PillButton } from '@/components/teamforge/Foundations';
import { useLocale } from '@/lib/i18n';

export default function DrillAdvisor({
    team,
}: {
    team: { id: number; name: string; tag: string } | null;
}) {
    const { t } = useLocale();

    const drills = [
        {
            priority: 'PRIORITY 01 / GRAPHS',
            title: t(
                'Shortest paths, fewer reruns.',
                'Кратчайшие пути без лишних WA.',
            ),
            sub: t(
                'Debug together before the next late WA.',
                'Разберите графы до следующего позднего WA.',
            ),
            set: 'CF 20C · CF 449B',
            meta: t('2 problems · 1800–2000', '2 задачи · 1800–2000'),
            duration: '03:00:00',
            target: t(
                'Target: debug < 12 min; no late WA',
                'Цель: отладка < 12 мин; без поздних WA',
            ),
            primary: true,
            href: '/rooms/create?name=Shortest+paths+lab&problems=20C,449B&tags=Graphs,Shortest+paths',
        },
        {
            priority: 'PRIORITY 02 / HAND-OFFS',
            title: t('Keep the next slot ready.', 'Готовьте следующий слот.'),
            sub: t(
                'Turn paper planning into a smooth queue.',
                'Превратите бумажный план в быструю передачу ПК.',
            ),
            set: 'CF 339D · CF 706D',
            meta: t('2 implementation problems', '2 задачи на реализацию'),
            duration: '01:00:00',
            target: t(
                'Target: stalls < 3 min; fair slot share',
                'Цель: простои < 3 мин; равная доля ПК',
            ),
            primary: false,
            href: '/rooms/create?name=Hand-off+sprint&problems=339D,706D&tags=Data+structures',
        },
        {
            priority: 'PRIORITY 03 / DP',
            title: t(
                'Test the smallest case first.',
                'Проверяйте малые тесты сразу.',
            ),
            sub: t(
                'Build a shared boundary-case checklist.',
                'Соберите общий чек-лист граничных случаев.',
            ),
            set: 'CF 455A · CF 474D · CF 189A',
            meta: t('3 dynamic programming problems', '3 задачи на динамику'),
            duration: '01:15:00',
            target: t(
                'Target: first-submit AC on 2 / 3',
                'Цель: AC с первой попытки на 2 / 3',
            ),
            primary: false,
            href: '/rooms/create?name=DP+boundary+drill&problems=455A,474D,189A&tags=DP',
        },
    ];

    return (
        <div className="min-h-screen bg-[#F5F5F7] text-[#1D1D1F]">
            <Head
                title={t(
                    'Smart Weakness Drill Advisor — TeamForge',
                    'Советник тренировок — TeamForge',
                )}
            />
            <TopNav active="analytics" />

            <main className="mx-auto max-w-[1120px] px-4 py-8 sm:px-6">
                <div className="flex flex-wrap items-start justify-between gap-4">
                    <div>
                        <div className="text-[11px] font-semibold tracking-[0.06em] text-[#6E6E73] uppercase">
                            {team && `${team.tag} / `}
                            {t('TEAM DRILL ADVISOR', 'СОВЕТНИК ТРЕНИРОВОК')}
                        </div>
                        <h1 className="mt-1 text-[34px] font-semibold tracking-tight text-[#1D1D1F]">
                            {t(
                                'Find the pattern. Train past it.',
                                'Найдите паттерн. Закройте слабое место.',
                            )}
                        </h1>
                    </div>
                    <Link href="/analytics">
                        <PillButton
                            variant="secondary"
                            className="px-4 py-2 text-[12px]"
                        >
                            {t('Back to Telemetry', 'К телеметрии')}
                        </PillButton>
                    </Link>
                </div>

                {!team ? (
                    <div className="mt-6 rounded-[24px] border border-[#E5E5EA] bg-white p-6">
                        <p className="text-[14px] text-[#6E6E73]">
                            {t(
                                'Create or join a team to use the training templates.',
                                'Создай команду или вступи в неё, чтобы использовать шаблоны тренировок.',
                            )}
                        </p>
                        <Link
                            href="/team"
                            className="mt-3 inline-block text-[13px] font-medium text-[#0071E3] hover:underline"
                        >
                            {t('Go to Teams', 'К командам')}
                        </Link>
                    </div>
                ) : (
                    <>
                        <h2 className="mt-8 text-[22px] font-semibold text-[#1D1D1F]">
                            {t('Training templates', 'Шаблоны тренировок')}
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
                                        <p className="mt-1.5 text-[13px] text-[#6E6E73]">
                                            {d.sub}
                                        </p>

                                        <div className="mt-4 rounded-xl bg-[#F5F5F7] p-3.5">
                                            <div className="font-mono text-[12px] font-medium text-[#1D1D1F]">
                                                {d.set}
                                            </div>
                                            <div className="mt-1 text-[11px] text-[#6E6E73]">
                                                {d.meta}
                                            </div>
                                        </div>

                                        <div className="mt-5 font-mono text-[28px] font-semibold text-[#1D1D1F]">
                                            {d.duration}
                                        </div>
                                        <div className="mt-1 text-[12px] font-medium text-[#248A3D]">
                                            {d.target}
                                        </div>
                                    </div>

                                    <div className="mt-5">
                                        <Link
                                            href={`${d.href}&team=${team.id}`}
                                        >
                                            <PillButton
                                                variant={
                                                    d.primary
                                                        ? 'primary'
                                                        : 'soft'
                                                }
                                                className="w-full"
                                            >
                                                {t(
                                                    'Create Drill Room',
                                                    'Создать комнату',
                                                )}
                                            </PillButton>
                                        </Link>
                                    </div>
                                </div>
                            ))}
                        </div>
                    </>
                )}
            </main>
        </div>
    );
}
