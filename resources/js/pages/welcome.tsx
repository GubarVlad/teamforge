import React from 'react';
import { Head, Link } from '@inertiajs/react';
import { TopNav } from '@/components/teamforge/TopNav';
import { CodeEditorLockBanner, QueueSlotCard, StatusPill } from '@/components/teamforge/Foundations';
import { formatDuration, useLocale } from '@/lib/i18n';

interface PreviewRoom {
    id: number;
    name: string;
    remaining_seconds: number;
    workstation_state: 'free' | 'occupied' | 'overdue';
    active_holder_name: string;
    slot_remaining_seconds: number;
    queue_entries?: Array<{
        id: number;
        position: number;
        member_name: string;
        mode: string;
        status: string;
        remaining_seconds: number;
    }>;
}

export default function Welcome({
    previewRoom,
}: {
    previewRoom?: PreviewRoom | null;
}) {
    const { t } = useLocale();

    const queue = previewRoom?.queue_entries?.length
        ? previewRoom.queue_entries
        : [
              { id: 1, position: 1, member_name: 'Alex', mode: 'coding', status: 'active', remaining_seconds: 700 },
              { id: 2, position: 2, member_name: 'Elena', mode: 'ready', status: 'waiting', remaining_seconds: 900 },
              { id: 3, position: 3, member_name: 'Marcus', mode: 'paper', status: 'waiting', remaining_seconds: 900 },
          ];

    const modeLabel = (mode: string) => {
        if (mode === 'coding') return t('Coding', 'Кодит');
        if (mode === 'ready') return t('Ready to code', 'Готов к коду');
        return t('On paper', 'На бумаге');
    };

    return (
        <div className="min-h-screen bg-[#F5F5F7] text-[#1D1D1F]">
            <Head title="TeamForge — Tactical Single-PC ICPC Practice Arena" />
            <TopNav active="overview" isLanding />

            {/* Hero Section */}
            <section className="mx-auto max-w-[1120px] px-4 pt-16 pb-12 text-center sm:px-6 sm:pt-20">
                <p className="text-[11px] font-semibold tracking-[0.08em] text-[#6E6E73] uppercase">
                    {t('BUILT FOR THE TEAM, NOT THE RATING.', 'СОЗДАНО ДЛЯ КОМАНДЫ, А НЕ ДЛЯ РЕЙТИНГА.')}
                </p>
                <h1 className="mx-auto mt-4 max-w-[780px] text-[42px] leading-[1.08] font-semibold tracking-[-0.03em] text-[#1D1D1F] sm:text-[60px]">
                    {t('One workstation. Three minds. Zero rating risk.', 'Один компьютер. Три ума. Нулевой риск рейтинга.')}
                </h1>
                <p className="mx-auto mt-5 max-w-[540px] text-[16px] leading-relaxed text-[#6E6E73]">
                    {t(
                        'The tactical practice arena for competitive programming teams. Think together. Take your turn. Get better without the rating anxiety.',
                        'Тактическая арена для команд по спортивному программированию. Думайте вместе, соблюдайте очередь к ПК и растите без страха потерять рейтинг.',
                    )}
                </p>

                <div className="mt-8 flex flex-wrap items-center justify-center gap-3">
                    <Link
                        href="/workspace"
                        className="inline-flex items-center rounded-full bg-[#0071E3] px-6 py-3 text-[14px] font-medium text-white transition-all hover:bg-[#0062C4]"
                    >
                        {t('Launch your workspace', 'Открыть рабочую зону')}
                    </Link>
                    <Link
                        href="/rooms/create"
                        className="inline-flex items-center rounded-full bg-[#E5F1FB] px-6 py-3 text-[14px] font-medium text-[#0071E3] transition-all hover:bg-[#D5E9FA]"
                    >
                        {t('Explore the arena', 'Создать комнату')}
                    </Link>
                </div>

                <p className="mt-4 text-[11px] text-[#8E8E93]">
                    {t(
                        'Open-core. Self-hostable. Made for ICPC & Codeforces.',
                        'Open-core. Self-hosted. Создано для ICPC и Codeforces.',
                    )}
                </p>

                {/* Live Interactive Preview Card */}
                <div className="mt-12 rounded-[28px] border border-[#E5E5EA] bg-white p-6 text-left shadow-[0_12px_40px_rgba(0,0,0,0.04)] sm:p-8">
                    <div className="flex flex-wrap items-center justify-between gap-4 border-b border-[#F0F0F3] pb-4">
                        <div className="text-[14px] font-semibold text-[#1D1D1F]">
                            NORTH / {previewRoom?.name ?? 'ICPC Training #24'}
                        </div>
                        <div className="flex items-center gap-3">
                            <span className="font-mono text-[16px] font-medium text-[#1D1D1F]">
                                {formatDuration(previewRoom?.remaining_seconds ?? 11924)}
                            </span>
                            <StatusPill
                                variant={previewRoom?.workstation_state ?? 'occupied'}
                                label={t('OCCUPIED', 'ЗАНЯТ')}
                            />
                        </div>
                    </div>

                    <div className="mt-6 grid gap-6 lg:grid-cols-12">
                        <div className="lg:col-span-5">
                            <div className="text-[11px] font-semibold tracking-[0.06em] text-[#6E6E73] uppercase">
                                {t('PROBLEM D · GRAPHS', 'ЗАДАЧА D · ГРАФЫ')}
                            </div>
                            <h2 className="mt-1.5 text-[24px] font-semibold tracking-tight text-[#1D1D1F]">
                                Tree Distances
                            </h2>
                            <p className="mt-2 text-[13px] leading-relaxed text-[#6E6E73]">
                                {t(
                                    'Find the sum of distances from every vertex to all other vertices in the tree.',
                                    'Найдите сумму расстояний от каждой вершины до всех остальных вершин дерева.',
                                )}
                            </p>

                            <div className="mt-5 grid grid-cols-2 gap-4 rounded-2xl bg-[#F5F5F7] p-4 font-mono text-[12px]">
                                <div>
                                    <div className="text-[10px] font-semibold text-[#8E8E93] uppercase">INPUT</div>
                                    <pre className="mt-1.5 text-[#1D1D1F]">{"5\n1 2\n1 3\n3 4\n3 5"}</pre>
                                </div>
                                <div>
                                    <div className="text-[10px] font-semibold text-[#8E8E93] uppercase">OUTPUT</div>
                                    <pre className="mt-1.5 text-[#1D1D1F]">6 9 5 8 8</pre>
                                </div>
                            </div>
                        </div>

                        <div className="flex flex-col justify-between rounded-2xl border border-[#E5E5EA] bg-[#FAFAFC] p-4 lg:col-span-7">
                            <div>
                                <div className="flex items-center justify-between text-[12px] text-[#6E6E73]">
                                    <span className="font-mono font-medium text-[#1D1D1F]">solution.cpp</span>
                                    <span>C++20</span>
                                </div>
                                <pre className="mt-3 overflow-x-auto font-mono text-[12px] leading-6 text-[#1D1D1F]">
{`1  void reroot(int u, int parent) {
2    for (int v : adj[u]) {
3      if (v == parent) continue;
4      ans[v] = ans[u] + n - 2 * size[v];
5      reroot(v, u);
6    }
7  }`}
                                </pre>
                            </div>

                            <div className="mt-4">
                                <CodeEditorLockBanner
                                    locked={false}
                                    message={t(
                                        `${previewRoom?.active_holder_name ?? 'Alex'} has exclusive editor control`,
                                        `${previewRoom?.active_holder_name ?? 'Alex'} удерживает эксклюзивный доступ`,
                                    )}
                                    rightText={formatDuration(previewRoom?.slot_remaining_seconds ?? 700)}
                                />
                            </div>
                        </div>
                    </div>

                    <div className="mt-6 grid gap-3 sm:grid-cols-3">
                        {queue.slice(0, 3).map((entry) => (
                            <QueueSlotCard
                                key={entry.id}
                                position={entry.position}
                                name={entry.member_name}
                                statusLabel={modeLabel(entry.mode)}
                                time={formatDuration(entry.remaining_seconds)}
                                active={entry.status === 'active'}
                            />
                        ))}
                    </div>
                </div>
            </section>

            {/* Features Bento Grid */}
            <section className="mx-auto max-w-[1120px] px-4 py-16 sm:px-6">
                <h2 className="text-[32px] font-semibold tracking-tight text-[#1D1D1F] sm:text-[38px]">
                    {t('Less coordination. More solving.', 'Меньше хаоса. Больше решённых задач.')}
                </h2>
                <p className="mt-2 text-[15px] text-[#6E6E73]">
                    {t(
                        'A deliberate workspace for the way competitive teams actually train.',
                        'Продуманное пространство для реальных тренировок олимпиадных команд.',
                    )}
                </p>

                <div className="mt-10 grid gap-6 md:grid-cols-2">
                    <div className="rounded-[24px] border border-[#E5E5EA] bg-white p-7">
                        <div className="text-[11px] font-semibold tracking-[0.06em] text-[#8E8E93] uppercase">
                            01 / {t('PRACTICE WITHOUT THE TRADE-OFF', 'ТРЕНИРОВКА БЕЗ КОМПРОМИССОВ')}
                        </div>
                        <h3 className="mt-3 text-[24px] leading-snug font-semibold text-[#1D1D1F]">
                            {t('Your ambition goes up.\nYour official rating stays put.', 'Амбиции растут.\nОфициальный рейтинг не страдает.')}
                        </h3>
                        <p className="mt-3 text-[14px] leading-relaxed text-[#6E6E73]">
                            {t(
                                'Train on real Codeforces problem sets in a practice mirror. Submissions and team ratings live here, never on your official handle.',
                                'Решайте реальные задачи Codeforces в безопасном зеркале. Посылки и командный рейтинг остаются здесь и не влияют на официальный профиль.',
                            )}
                        </p>
                        <div className="mt-6 grid grid-cols-2 gap-4 rounded-2xl bg-[#F5F5F7] p-4">
                            <div>
                                <div className="font-mono text-[20px] font-semibold text-[#0071E3]">1640</div>
                                <div className="mt-0.5 text-[12px] text-[#6E6E73]">
                                    {t('Team practice rating', 'Командный рейтинг')}
                                </div>
                            </div>
                            <div>
                                <div className="font-mono text-[18px] font-medium text-[#1D1D1F]">
                                    {t('Untouched', 'Не затронут')}
                                </div>
                                <div className="mt-0.5 text-[12px] text-[#6E6E73]">
                                    {t('Official handle rating', 'Официальный рейтинг')}
                                </div>
                            </div>
                        </div>
                    </div>

                    <div className="rounded-[24px] border border-[#E5E5EA] bg-white p-7">
                        <div className="text-[11px] font-semibold tracking-[0.06em] text-[#8E8E93] uppercase">
                            02 / {t('ALWAYS IN SYNC', 'ВСЕГДА В СИНХРОНЕ')}
                        </div>
                        <h3 className="mt-3 text-[24px] leading-snug font-semibold text-[#1D1D1F]">
                            {t('One shared state.\nInstantly.', 'Единое состояние.\nМгновенно.')}
                        </h3>
                        <p className="mt-3 text-[14px] leading-relaxed text-[#6E6E73]">
                            {t(
                                'Laravel Reverb keeps queue ownership, timers and hand-offs in sync over WebSockets across workstation and mobile.',
                                'Laravel Reverb синхронизирует очередь к клавиатуре, таймеры и передачи хода по WebSockets между ПК и смартфонами.',
                            )}
                        </p>
                        <div className="mt-6 inline-flex items-center gap-2 rounded-full bg-[#E8F6EC] px-3.5 py-1.5 text-[12px] font-medium text-[#248A3D]">
                            <span className="size-2 rounded-full bg-[#248A3D]" />
                            {t('Connected · all 3 teammates', 'Подключено · все 3 участника')}
                        </div>
                    </div>

                    <div className="rounded-[24px] border border-[#E5E5EA] bg-white p-7">
                        <div className="text-[11px] font-semibold tracking-[0.06em] text-[#8E8E93] uppercase">
                            03 / {t('ONE KEYBOARD, NO CONFLICTS', 'ОДНА КЛАВИАТУРА БЕЗ КОНФЛИКТОВ')}
                        </div>
                        <h3 className="mt-3 text-[24px] leading-snug font-semibold text-[#1D1D1F]">
                            {t('A fair turn.\nA focused editor.', 'Честный слот.\nСфокусированный редактор.')}
                        </h3>
                        <p className="mt-3 text-[14px] leading-relaxed text-[#6E6E73]">
                            {t(
                                'FIFO, Shortest Job First or Urgency Priority. One active holder; everyone else reads and reasons.',
                                'FIFO, Shortest Job First или Urgency Priority. Один активный владелец клавиатуры, остальные работают на бумаге.',
                            )}
                        </p>
                        <div className="mt-6 flex flex-wrap gap-2">
                            <StatusPill variant="free" label="FREE" />
                            <StatusPill variant="occupied" label="OCCUPIED" />
                            <StatusPill variant="overdue" label="OVERDUE" />
                        </div>
                        <div className="mt-3 font-mono text-[11px] text-[#8E8E93]">
                            FreeState → OccupiedState → OverdueState
                        </div>
                    </div>

                    <div className="rounded-[24px] border border-[#E5E5EA] bg-white p-7">
                        <div className="text-[11px] font-semibold tracking-[0.06em] text-[#8E8E93] uppercase">
                            04 / {t('TURN PRACTICE INTO PROGRESS', 'АНАЛИЗ КАЖДОЙ МИНУТЫ')}
                        </div>
                        <h3 className="mt-3 text-[24px] leading-snug font-semibold text-[#1D1D1F]">
                            {t('See the round.\nFind your next edge.', 'Видьте весь раунд.\nНаходите точки роста.')}
                        </h3>
                        <p className="mt-3 text-[14px] leading-relaxed text-[#6E6E73]">
                            {t(
                                'Practice rating, Gantt timelines, keyboard stall detection and penalty attribution. A post-mortem that makes the next round better.',
                                'Диаграммы Ганта, детектор простоев клавиатуры и аудит штрафного времени. Разбор, который усиливает команду.',
                            )}
                        </p>
                        <div className="mt-6 grid grid-cols-2 gap-4">
                            <div>
                                <div className="font-mono text-[26px] font-semibold text-[#1D1D1F]">92.4%</div>
                                <div className="text-[12px] text-[#6E6E73]">{t('Utilization', 'Загрузка ПК')}</div>
                            </div>
                            <div>
                                <div className="font-mono text-[26px] font-semibold text-[#1D1D1F]">08:12</div>
                                <div className="text-[12px] text-[#6E6E73]">{t('First AC', 'Первый AC')}</div>
                            </div>
                        </div>
                    </div>
                </div>
            </section>

            {/* Open-Core Pricing / Distribution */}
            <section className="mx-auto max-w-[1120px] px-4 py-16 sm:px-6">
                <h2 className="text-[32px] font-semibold tracking-tight text-[#1D1D1F] sm:text-[38px]">
                    {t('Open at the core. Ready for your team.', 'Открытое ядро. Готово для вашей команды.')}
                </h2>
                <p className="mt-2 text-[15px] text-[#6E6E73]">
                    {t(
                        'Run it yourself, start in the cloud, or bring your entire campus.',
                        'Запускайте на своём сервере, стартуйте в облаке или подключите весь университет.',
                    )}
                </p>

                <div className="mt-10 grid gap-6 md:grid-cols-3">
                    <div className="flex flex-col justify-between rounded-[24px] border border-[#E5E5EA] bg-white p-7">
                        <div>
                            <div className="text-[12px] font-semibold text-[#0071E3]">Community MIT</div>
                            <h3 className="mt-2 text-[22px] font-semibold text-[#1D1D1F]">
                                {t('Yours to run.', 'Свой сервер.')}
                            </h3>
                            <p className="mt-2 text-[13px] text-[#6E6E73]">
                                {t('The complete tactical foundation.', 'Полная открытая база под лицензией MIT.')}
                            </p>
                            <ul className="mt-5 space-y-2 text-[13px] text-[#1D1D1F]">
                                <li>{t('Self-host on your infrastructure', 'Запуск на своей инфраструктуре')}</li>
                                <li>{t('Single-PC queue & editor lock', 'Очередь к ПК и блокировка редактора')}</li>
                                <li>{t('Open source under MIT', 'Открытый код по лицензии MIT')}</li>
                            </ul>
                        </div>
                        <div className="mt-7">
                            <Link
                                href="/register"
                                className="inline-flex items-center rounded-full bg-[#E5F1FB] px-5 py-2.5 text-[13px] font-medium text-[#0071E3] hover:bg-[#D5E9FA]"
                            >
                                {t('Explore the source', 'Создать аккаунт')}
                            </Link>
                        </div>
                    </div>

                    <div className="flex flex-col justify-between rounded-[24px] border border-[#0071E3]/30 bg-white p-7 shadow-[0_8px_30px_rgba(0,113,227,0.06)]">
                        <div>
                            <div className="text-[12px] font-semibold text-[#0071E3]">Cloud Free</div>
                            <h3 className="mt-2 text-[22px] font-semibold text-[#1D1D1F]">
                                {t('Start for free.', 'Старт бесплатно.')}
                            </h3>
                            <p className="mt-2 text-[13px] text-[#6E6E73]">
                                {t('Less setup. More practice.', 'Без настройки сервера и БД.')}
                            </p>
                            <ul className="mt-5 space-y-2 text-[13px] text-[#1D1D1F]">
                                <li>{t('Hosted workspace for one squad', 'Облачная зона для 1 команды')}</li>
                                <li>{t('5 practice contests / month', 'До 5 тренировок в месяц')}</li>
                                <li>{t('30-day practice history', 'История телеметрии за 30 дней')}</li>
                            </ul>
                        </div>
                        <div className="mt-7">
                            <Link
                                href="/team/create"
                                className="inline-flex items-center rounded-full bg-[#0071E3] px-5 py-2.5 text-[13px] font-medium text-white hover:bg-[#0062C4]"
                            >
                                {t('Create a free workspace', 'Создать рабочую зону')}
                            </Link>
                        </div>
                    </div>

                    <div className="flex flex-col justify-between rounded-[24px] border border-[#E5E5EA] bg-white p-7">
                        <div>
                            <div className="text-[12px] font-semibold text-[#0071E3]">Pro & Campus</div>
                            <h3 className="mt-2 text-[22px] font-semibold text-[#1D1D1F]">
                                {t('Room to grow.', 'Для клубов и вузов.')}
                            </h3>
                            <p className="mt-2 text-[13px] text-[#6E6E73]">
                                {t('For committed teams and universities.', 'Для сильных команд и кафедр.')}
                            </p>
                            <ul className="mt-5 space-y-2 text-[13px] text-[#1D1D1F]">
                                <li>{t('Ghost Matches & PDF post-mortems', 'Ghost Match и экспорт в PDF')}</li>
                                <li>{t('Extended retention & team insights', 'Расширенная аналитика команды')}</li>
                                <li>{t('Campus administration & quotas', 'Панель тренера и мультитенантность')}</li>
                            </ul>
                        </div>
                        <div className="mt-7">
                            <Link
                                href="/admin"
                                className="inline-flex items-center rounded-full bg-[#E5F1FB] px-5 py-2.5 text-[13px] font-medium text-[#0071E3] hover:bg-[#D5E9FA]"
                            >
                                {t('Explore Pro & Campus', 'Открыть админ-панель')}
                            </Link>
                        </div>
                    </div>
                </div>
            </section>

            {/* Footer */}
            <footer className="border-t border-[#E5E5EA] bg-white py-8">
                <div className="mx-auto flex max-w-[1120px] flex-col gap-4 px-4 text-[12px] text-[#8E8E93] sm:flex-row sm:items-center sm:justify-between sm:px-6">
                    <div className="flex flex-wrap items-center gap-6 font-mono text-[11px]">
                        <span>PHP 8.5</span>
                        <span>Laravel 13</span>
                        <span>React 19</span>
                        <span>Node.js 26</span>
                        <span>PostgreSQL</span>
                        <span>Laravel Reverb</span>
                    </div>
                    <div>TeamForge · {t('Built for the next round.', 'Создано для следующего раунда.')}</div>
                </div>
            </footer>
        </div>
    );
}
