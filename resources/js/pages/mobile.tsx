import React, { useEffect, useState } from 'react';
import { Head, Link, router, useForm } from '@inertiajs/react';
import { TopNav } from '@/components/teamforge/TopNav';
import { PillButton, StatusPill } from '@/components/teamforge/Foundations';
import { formatDuration, useLocale } from '@/lib/i18n';
import { cn } from '@/lib/utils';

interface ProblemItem {
    id: number;
    code: string;
    status: 'unattempted' | 'attempted' | 'solved';
}

interface QueueEntry {
    id: number;
    position: number;
    member_name: string;
    mode: 'coding' | 'ready' | 'paper';
    status: 'active' | 'waiting' | 'completed';
    remaining_seconds: number;
}

interface MobileRoom {
    id: number;
    name: string;
    remaining_seconds: number;
    slot_duration_minutes: number;
    slot_remaining_seconds: number;
    active_holder_name: string;
    workstation_state: 'free' | 'occupied' | 'overdue';
    queue_strategy: string;
    team?: { tag: string };
    problems: ProblemItem[];
    queue_entries: QueueEntry[];
}

export default function MobileCompanion({
    room: initialRoom,
    hasTeams = false,
    viewerName: initialViewer,
}: {
    room: MobileRoom | null;
    hasTeams?: boolean;
    viewerName: string;
}) {
    const { t } = useLocale();
    const joinForm = useForm({ invite_code: '' });
    const [room, setRoom] = useState<MobileRoom | null>(initialRoom);
    const [viewer, setViewer] = useState(initialViewer || initialRoom?.active_holder_name || 'Member');
    const [roundSec, setRoundSec] = useState(initialRoom?.remaining_seconds ?? 0);
    const [slotSec, setSlotSec] = useState(initialRoom?.slot_remaining_seconds ?? 0);
    const [myMode, setMyMode] = useState<'paper' | 'ready'>('ready');
    const [selectedProb, setSelectedProb] = useState<string>(initialRoom?.problems?.[0]?.code || 'A');

    useEffect(() => {
        setRoom(initialRoom);
        if (initialRoom) {
            setRoundSec(initialRoom.remaining_seconds);
            setSlotSec(initialRoom.slot_remaining_seconds);
        }
    }, [initialRoom]);

    // 1-second live tick
    useEffect(() => {
        if (!room) return;
        const timer = setInterval(() => {
            setRoundSec((s) => Math.max(0, s - 1));
            setSlotSec((s) => Math.max(0, s - 1));
        }, 1000);
        return () => clearInterval(timer);
    }, [room?.id]);

    // Live sync polling with /workspace/state every 4s
    useEffect(() => {
        if (!room) return;
        const poller = setInterval(async () => {
            try {
                const res = await fetch(`/workspace/state?room=${room.id}`);
                if (!res.ok) return;
                const json = await res.json();
                if (json.room) {
                    setRoom(json.room);
                }
            } catch {
                // silent
            }
        }, 4000);
        return () => clearInterval(poller);
    }, [room?.id]);

    if (!room) {
        return (
            <div className="min-h-screen bg-[#F5F5F7] text-[#1D1D1F]">
                <Head title={t('Mobile Queue Companion — TeamForge', 'Мобильный трекер очереди — TeamForge')} />
                <TopNav active="mobile" />
                <main className="mx-auto flex max-w-[440px] flex-col items-center px-4 py-12">
                    <div className="w-full rounded-[36px] border border-[#E5E5EA] bg-white p-7 text-center shadow-sm">
                        <div className="text-[20px] font-semibold">TeamForge Mobile</div>
                        <p className="mt-2 text-[13px] text-[#6E6E73]">
                            {hasTeams
                                ? t('No active practice room for your team yet.', 'У вашей команды пока нет активной комнаты.')
                                : t('Join a room by invite code or create a team first.', 'Введите код комнаты или создайте команду.')}
                        </p>
                        <form
                            onSubmit={(e) => {
                                e.preventDefault();
                                joinForm.post('/rooms/join');
                            }}
                            className="mt-5 space-y-3"
                        >
                            <input
                                type="text"
                                required
                                placeholder="TF-849-ICPC"
                                value={joinForm.data.invite_code}
                                onChange={(e) => joinForm.setData('invite_code', e.target.value)}
                                className="w-full rounded-xl bg-[#F5F5F7] px-3.5 py-2.5 text-center font-mono text-[14px] uppercase outline-none"
                            />
                            <PillButton type="submit" className="w-full">
                                {t('Join room', 'Войти в комнату')}
                            </PillButton>
                        </form>
                        <div className="mt-4">
                            <Link
                                href={hasTeams ? '/rooms/create' : '/team/create'}
                                className="text-[13px] font-medium text-[#0071E3] hover:underline"
                            >
                                {hasTeams ? t('Create practice room', 'Создать комнату') : t('Create team', 'Создать команду')}
                            </Link>
                        </div>
                    </div>
                </main>
            </div>
        );
    }

    const totalSlotSec = Math.max(1, room.slot_duration_minutes * 60);
    const progress = Math.min(1, Math.max(0, slotSec / totalSlotSec));
    const radius = 78;
    const circumference = 2 * Math.PI * radius;
    const strokeDashoffset = circumference * (1 - progress);

    const solvedCount = room.problems.filter((p) => p.status === 'solved').length;
    const waitingQueue = room.queue_entries.filter((e) => e.status !== 'active');

    const handleRequestKeyboard = () => {
        router.post(
            '/workspace/queue/request',
            { room_id: room.id, member_name: viewer },
            { preserveScroll: true },
        );
    };

    const handleModeToggle = (mode: 'paper' | 'ready') => {
        setMyMode(mode);
        router.post(
            '/workspace/queue/mode',
            { room_id: room.id, member_name: viewer, mode },
            { preserveScroll: true },
        );
    };

    const handleReleaseIfHolder = () => {
        router.post('/workspace/queue/release', { room_id: room.id }, { preserveScroll: true });
    };

    return (
        <div className="min-h-screen bg-[#F5F5F7] text-[#1D1D1F]">
            <Head title={t('Mobile Queue Companion — TeamForge', 'Мобильный трекер очереди — TeamForge')} />
            <TopNav active="mobile" />

            <main className="mx-auto flex max-w-[1000px] flex-col items-center px-4 py-8">
                {/* Desktop helper bar to switch teammate perspective or jump to workspace */}
                <div className="mb-6 flex w-full max-w-[420px] flex-wrap items-center justify-between gap-2 rounded-2xl border border-[#E5E5EA] bg-white px-4 py-2.5 text-[12px]">
                    <div className="flex items-center gap-1.5">
                        <span className="text-[#6E6E73]">{t('Device:', 'Устройство:')}</span>
                        {(room.queue_entries.length
                            ? room.queue_entries.map((q) => q.member_name)
                            : [room.active_holder_name]
                        ).map((name) => (
                            <button
                                key={name}
                                type="button"
                                onClick={() => setViewer(name)}
                                className={cn(
                                    'cursor-pointer rounded-full px-2.5 py-0.5 font-medium',
                                    viewer === name
                                        ? 'bg-[#0071E3] text-white'
                                        : 'bg-[#F5F5F7] text-[#6E6E73]',
                                )}
                            >
                                {name}
                            </button>
                        ))}
                    </div>
                    <Link href="/workspace" className="font-medium text-[#0071E3] hover:underline">
                        {t('Open PC View', 'Открыть ПК')}
                    </Link>
                </div>

                {/* Mobile Phone Companion Frame (matches Figma 08 · Mobile Queue Companion) */}
                <div className="w-full max-w-[390px] rounded-[40px] border border-[#E5E5EA] bg-[#F5F5F7] p-5 shadow-[0_20px_50px_rgba(0,0,0,0.08)]">
                    {/* Top Companion Header */}
                    <div className="flex items-center justify-between">
                        <div>
                            <div className="text-[22px] font-semibold tracking-tight text-[#1D1D1F]">
                                TeamForge
                            </div>
                            <div className="text-[12px] text-[#6E6E73]">
                                {room.team?.tag ?? 'NORTH'} / {room.name}
                            </div>
                        </div>
                        <StatusPill
                            variant={room.workstation_state}
                            label={
                                room.workstation_state === 'occupied'
                                    ? t('OCCUPIED', 'ЗАНЯТ')
                                    : room.workstation_state.toUpperCase()
                            }
                        />
                    </div>

                    {/* Circular Timer Card */}
                    <div className="mt-5 rounded-[24px] border border-[#E5E5EA] bg-white p-5 text-center shadow-xs">
                        <div className="flex items-center justify-between text-[11px] font-medium text-[#8E8E93]">
                            <span>{t('ROUND LEFT', 'ДО КОНЦА РАУНДА')}</span>
                            <span className="font-mono text-[#1D1D1F]">{formatDuration(roundSec)}</span>
                        </div>

                        <div className="relative mx-auto mt-4 flex size-[186px] items-center justify-center">
                            <svg className="size-full -rotate-90" viewBox="0 0 180 180">
                                <circle
                                    cx="90"
                                    cy="90"
                                    r={radius}
                                    fill="none"
                                    stroke="#E5E5EA"
                                    strokeWidth="8"
                                />
                                <circle
                                    cx="90"
                                    cy="90"
                                    r={radius}
                                    fill="none"
                                    stroke="#0071E3"
                                    strokeWidth="8"
                                    strokeLinecap="round"
                                    strokeDasharray={circumference}
                                    strokeDashoffset={strokeDashoffset}
                                    className="transition-all duration-500"
                                />
                            </svg>
                            <div className="absolute inset-0 flex flex-col items-center justify-center">
                                <span className="text-[10px] font-semibold tracking-[0.06em] text-[#8E8E93] uppercase">
                                    {t('SLOT REMAINING', 'ОСТАЛОСЬ В СЛОТЕ')}
                                </span>
                                <span className="mt-1 font-mono text-[32px] font-semibold tracking-tight text-[#1D1D1F]">
                                    {formatDuration(slotSec)}
                                </span>
                                <span className="mt-0.5 font-mono text-[11px] text-[#8E8E93]">
                                    {t('of', 'из')} {room.slot_duration_minutes}:00
                                </span>
                            </div>
                        </div>

                        <h2 className="mt-4 text-[18px] font-semibold text-[#1D1D1F]">
                            {viewer === room.active_holder_name
                                ? t('You hold the keyboard', 'Вы за клавиатурой')
                                : t(
                                      `${room.active_holder_name} holds the keyboard`,
                                      `${room.active_holder_name} за клавиатурой`,
                                  )}
                        </h2>
                        <p className="mt-1 text-[12px] text-[#6E6E73]">
                            {viewer === room.active_holder_name
                                ? t('Edit on the main workstation or pass control.', 'Пишите код на ПК или передайте слот.')
                                : t('Your view is read-only. Think together.', 'Режим чтения. Думайте над задачей.')}
                        </p>
                    </div>

                    {/* Up Next Queue */}
                    <div className="mt-5">
                        <div className="flex items-center justify-between text-[13px]">
                            <span className="font-semibold text-[#1D1D1F]">
                                {t('Up next', 'Далее в очереди')}
                            </span>
                            <span className="font-mono text-[11px] text-[#8E8E93]">
                                {room.queue_strategy}
                            </span>
                        </div>

                        <div className="mt-2.5 space-y-2">
                            {waitingQueue.map((entry) => (
                                <div
                                    key={entry.id}
                                    className="flex items-center justify-between rounded-2xl border border-[#E5E5EA] bg-white px-4 py-3 text-[13px]"
                                >
                                    <div className="flex items-center gap-3">
                                        <span className="font-mono text-[11px] text-[#8E8E93]">
                                            {String(entry.position).padStart(2, '0')}
                                        </span>
                                        <span className="font-medium text-[#1D1D1F]">
                                            {entry.member_name}{' '}
                                            {entry.member_name === viewer && (
                                                <span className="text-[#6E6E73]">
                                                    ({t('you', 'вы')})
                                                </span>
                                            )}
                                        </span>
                                    </div>
                                    <span
                                        className={cn(
                                            'text-[12px] font-medium',
                                            entry.mode === 'ready'
                                                ? 'text-[#248A3D]'
                                                : 'text-[#6E6E73]',
                                        )}
                                    >
                                        {entry.mode === 'ready'
                                            ? t('Ready to code', 'Готов к коду')
                                            : t('On paper', 'На бумаге')}
                                    </span>
                                </div>
                            ))}
                        </div>
                    </div>

                    {/* Primary CTA */}
                    <div className="mt-4">
                        {viewer === room.active_holder_name ? (
                            <PillButton onClick={handleReleaseIfHolder} className="w-full py-3.5 text-[14px]">
                                {t('Pass Keyboard to Next', 'Передать клавиатуру следующему')}
                            </PillButton>
                        ) : (
                            <PillButton onClick={handleRequestKeyboard} className="w-full py-3.5 text-[14px]">
                                {t('Request Keyboard', 'Запросить клавиатуру')}
                            </PillButton>
                        )}
                    </div>

                    {/* Segmented Mode Toggle */}
                    <div className="mt-3 grid grid-cols-2 rounded-2xl bg-[#E5E5EA]/70 p-1 text-[13px] font-medium">
                        <button
                            type="button"
                            onClick={() => handleModeToggle('paper')}
                            className={cn(
                                'cursor-pointer rounded-xl py-2 transition-all',
                                myMode === 'paper'
                                    ? 'bg-white text-[#1D1D1F] shadow-xs'
                                    : 'text-[#6E6E73]',
                            )}
                        >
                            {t('On Paper', 'На бумаге')}
                        </button>
                        <button
                            type="button"
                            onClick={() => handleModeToggle('ready')}
                            className={cn(
                                'cursor-pointer rounded-xl py-2 transition-all',
                                myMode === 'ready'
                                    ? 'bg-white text-[#1D1D1F] shadow-xs'
                                    : 'text-[#6E6E73]',
                            )}
                        >
                            {t('Ready to Code', 'Готов к коду')}
                        </button>
                    </div>

                    {/* Problem Board */}
                    <div className="mt-5">
                        <div className="flex items-center justify-between text-[13px]">
                            <span className="font-semibold text-[#1D1D1F]">
                                {t('Problem board', 'Статус задач')}
                            </span>
                            <span className="font-mono text-[11px] text-[#6E6E73]">
                                {solvedCount} / {room.problems.length} {t('solved', 'решено')}
                            </span>
                        </div>

                        <div className="mt-2.5 grid grid-cols-6 gap-2">
                            {room.problems.map((p) => {
                                const isSolved = p.status === 'solved';
                                const isActive = p.code === selectedProb;
                                return (
                                    <button
                                        key={p.id}
                                        type="button"
                                        onClick={() => setSelectedProb(p.code)}
                                        className={cn(
                                            'cursor-pointer rounded-xl py-2 text-[12px] font-semibold transition-all',
                                            isSolved
                                                ? 'bg-[#E8F6EC] text-[#248A3D]'
                                                : isActive
                                                  ? 'bg-[#E5F1FB] text-[#0071E3]'
                                                  : 'bg-white text-[#1D1D1F]',
                                        )}
                                    >
                                        {p.code}
                                    </button>
                                );
                            })}
                        </div>
                    </div>

                    {/* Footer Sync */}
                    <div className="mt-5 text-center text-[11px]">
                        <div className="font-medium text-[#248A3D]">
                            ● {t('Live via WebSockets · all teammates in sync', 'Live WebSockets · команда синхронизирована')}
                        </div>
                        <div className="mt-1 text-[#8E8E93]">
                            {t('Practice Mirror Only — No Rating Risk', 'Только зеркало практики — без риска рейтинга')}
                        </div>
                    </div>
                </div>
            </main>
        </div>
    );
}
