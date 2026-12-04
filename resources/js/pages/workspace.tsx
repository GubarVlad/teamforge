import React, { useEffect, useMemo, useState } from 'react';
import { Head, Link, router, usePage } from '@inertiajs/react';
import { Check, Expand, FileDown, Lock, Minimize2, Play, Send } from 'lucide-react';
import { TopNav } from '@/components/teamforge/TopNav';
import {
    CodeEditorLockBanner,
    PillButton,
    QueueSlotCard,
    StatusPill,
} from '@/components/teamforge/Foundations';
import { formatDuration, useLocale } from '@/lib/i18n';
import { cn } from '@/lib/utils';

interface RoomProblem {
    id: number;
    code: string;
    external_id: string;
    title: string;
    rating: number;
    time_limit: string;
    memory_limit: string;
    statement: string;
    input_spec: string;
    output_spec: string;
    constraints: string;
    sample_input: string;
    sample_output: string;
    status: 'unattempted' | 'attempted' | 'solved';
    solved_by_name?: string | null;
}

interface QueueEntry {
    id: number;
    position: number;
    member_name: string;
    mode: 'coding' | 'ready' | 'paper';
    status: 'active' | 'waiting' | 'completed';
    remaining_seconds: number;
}

interface PracticeRoom {
    id: number;
    name: string;
    mode: string;
    status: string;
    invite_code: string;
    total_duration_seconds: number;
    remaining_seconds: number;
    slot_duration_minutes: number;
    grace_period_seconds: number;
    queue_strategy: string;
    active_holder_name: string;
    workstation_state: 'free' | 'occupied' | 'overdue';
    slot_remaining_seconds: number;
    code_language: string;
    current_code: string;
    scratch_notes: string;
    scratch_checklist: Array<{ id: number; text: string; done: boolean }>;
    team?: { id: number; name: string; tag: string };
    problems: RoomProblem[];
    queue_entries: QueueEntry[];
}

export default function Workspace({
    room: initialRoom,
    viewerName: initialViewer,
    initialView = 'coding',
}: {
    room: PracticeRoom;
    viewerName: string;
    initialView?: string;
}) {
    const { t } = useLocale();
    const { flash } = usePage<{ flash?: { success?: string } }>().props;

    const [room, setRoom] = useState<PracticeRoom>(initialRoom);
    const [viewMode, setViewMode] = useState<'coding' | 'paper'>(
        initialView === 'paper' ? 'paper' : 'coding',
    );
    const [fullscreenReader, setFullscreenReader] = useState(initialView === 'reader');
    const [viewer, setViewer] = useState(initialViewer || room.active_holder_name || 'Alex');
    const [selectedCode, setSelectedCode] = useState<string>('D');
    const [code, setCode] = useState<string>(initialRoom.current_code || '');
    const [language, setLanguage] = useState<string>(initialRoom.code_language || 'C++20');
    const [sampleResult, setSampleResult] = useState<{
        passed: boolean;
        message: string;
        runtime_ms: number;
        memory_mb: string;
    } | null>({
        passed: true,
        message: 'Sample 1 passed',
        runtime_ms: 15,
        memory_mb: '2.8 MB',
    });
    const [notes, setNotes] = useState(initialRoom.scratch_notes || '');
    const [checklist, setChecklist] = useState(initialRoom.scratch_checklist || []);
    const [roundSeconds, setRoundSeconds] = useState(initialRoom.remaining_seconds);
    const [slotSeconds, setSlotSeconds] = useState(initialRoom.slot_remaining_seconds);

    useEffect(() => {
        setRoom(initialRoom);
        setRoundSeconds(initialRoom.remaining_seconds);
        setSlotSeconds(initialRoom.slot_remaining_seconds);
        if (initialRoom.current_code) setCode(initialRoom.current_code);
    }, [initialRoom]);

    // Live 1s countdown
    useEffect(() => {
        const timer = setInterval(() => {
            setRoundSeconds((s) => Math.max(0, s - 1));
            setSlotSeconds((s) => Math.max(0, s - 1));
        }, 1000);
        return () => clearInterval(timer);
    }, []);

    // Live sync polling every 5s with DB (matches Mobile Companion)
    useEffect(() => {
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
        }, 5000);
        return () => clearInterval(poller);
    }, [room.id]);

    const problems = room.problems || [];
    const activeProblem = useMemo(
        () => problems.find((p) => p.code === selectedCode) ?? problems[0],
        [problems, selectedCode],
    );

    const isHolder = viewer.toLowerCase() === room.active_holder_name.toLowerCase();

    const modeLabel = (m: string) => {
        if (m === 'coding') return t('Coding', 'Кодит');
        if (m === 'ready') return t('Ready to code', 'Готов к коду');
        return t('On paper', 'На бумаге');
    };

    const handleRunSamples = async () => {
        if (!activeProblem) return;
        const csrf =
            document.querySelector<HTMLMetaElement>('meta[name="csrf-token"]')?.content || '';
        const res = await fetch('/workspace/run-samples', {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json',
                'X-CSRF-TOKEN': csrf,
                Accept: 'application/json',
            },
            body: JSON.stringify({
                room_id: room.id,
                problem_id: activeProblem.id,
                code,
            }),
        });
        if (res.ok) {
            setSampleResult(await res.json());
        }
    };

    const handleSubmit = () => {
        if (!activeProblem) return;
        router.post(
            '/workspace/submit',
            {
                room_id: room.id,
                problem_id: activeProblem.id,
                code,
                language,
                member_name: viewer,
            },
            { preserveScroll: true },
        );
    };

    const handleReleaseControl = () => {
        router.post('/workspace/queue/release', { room_id: room.id }, { preserveScroll: true });
    };

    const handleRequestTurn = () => {
        router.post(
            '/workspace/queue/request',
            { room_id: room.id, member_name: viewer },
            { preserveScroll: true },
        );
    };

    const handleToggleCheck = (id: number) => {
        const updated = checklist.map((item) =>
            item.id === id ? { ...item, done: !item.done } : item,
        );
        setChecklist(updated);
        router.post(
            '/workspace/notes',
            { room_id: room.id, scratch_notes: notes, scratch_checklist: updated },
            { preserveScroll: true },
        );
    };

    const handleSaveNotes = () => {
        router.post(
            '/workspace/notes',
            { room_id: room.id, scratch_notes: notes, scratch_checklist: checklist },
            { preserveScroll: true },
        );
    };

    const lineCount = Math.max(18, code.split('\n').length);

    return (
        <div className="min-h-screen bg-[#F5F5F7] text-[#1D1D1F]">
            <Head title={`${room.name} — TeamForge`} />
            <TopNav active="workspace" />

            <main className="mx-auto max-w-[1200px] px-4 py-7 sm:px-6">
                {flash?.success && (
                    <div className="mb-4 rounded-2xl border border-[#248A3D]/20 bg-[#E8F6EC] px-4 py-2.5 text-[13px] font-medium text-[#248A3D]">
                        {flash.success}
                    </div>
                )}

                {/* Workspace Header */}
                <div className="flex flex-wrap items-start justify-between gap-4">
                    <div>
                        <div className="text-[11px] font-semibold tracking-[0.06em] text-[#6E6E73] uppercase">
                            {room.team?.tag ?? 'NORTH'} / {t('PRACTICE MIRROR', 'ЗЕРКАЛО ПРАКТИКИ')}
                        </div>
                        <h1 className="mt-1 text-[28px] font-semibold tracking-tight text-[#1D1D1F]">
                            {room.name}
                        </h1>
                        <div className="mt-1.5 flex items-center gap-2 text-[12px] font-medium text-[#248A3D]">
                            <span className="size-1.5 rounded-full bg-[#248A3D]" />
                            {t('Live sync · 3 teammates connected', 'Синхронизация · 3 участника в сети')}
                        </div>
                    </div>

                    <div className="flex flex-col items-end gap-1.5">
                        <div className="flex items-center gap-3">
                            <div className="text-right">
                                <div className="text-[10px] font-semibold tracking-[0.06em] text-[#8E8E93] uppercase">
                                    {t('ROUND REMAINING', 'ОСТАЛОСЬ В РАУНДЕ')}
                                </div>
                                <div className="font-mono text-[26px] font-semibold tracking-tight text-[#1D1D1F]">
                                    {formatDuration(roundSeconds)}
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
                        <div className="text-[12px] text-[#6E6E73]">
                            {t('Active Keyboard & Editor:', 'Активный владелец ПК:')}{' '}
                            <span className="font-semibold text-[#1D1D1F]">
                                {room.active_holder_name}
                            </span>
                        </div>
                    </div>
                </div>

                {/* Fullscreen Problem Reader Banner (04B) */}
                {fullscreenReader ? (
                    <div className="mt-5 flex items-center justify-between rounded-2xl bg-[#E5F1FB] px-5 py-3 text-[13px]">
                        <span className="font-semibold text-[#0071E3]">
                            {t('FULL SCREEN / PROBLEM', 'ПОЛНЫЙ ЭКРАН / ЗАДАЧА')} {activeProblem?.code}
                        </span>
                        <span className="text-[#6E6E73]">
                            {t(
                                'Reading view · keyboard ownership is unchanged',
                                'Режим чтения · владение клавиатурой не меняется',
                            )}
                        </span>
                    </div>
                ) : (
                    /* Mode & Viewer Switcher Bar (04 / 04A) */
                    <div className="mt-5 flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-[#E5E5EA] bg-white px-5 py-3">
                        <div className="flex flex-wrap items-center gap-3 text-[13px] text-[#6E6E73]">
                            <span>
                                {t('Viewing as', 'Вы просматриваете как')}{' '}
                                <strong className="text-[#1D1D1F]">{viewer}</strong> ·{' '}
                                {viewMode === 'paper'
                                    ? t('On Paper', 'На бумаге')
                                    : isHolder
                                      ? t('Active holder', 'Активный владелец')
                                      : t('Read-only teammate', 'Режим чтения')}
                            </span>
                            <div className="inline-flex rounded-full bg-[#F5F5F7] p-0.5 text-[11px]">
                                {['Alex', 'Elena', 'Marcus'].map((name) => (
                                    <button
                                        key={name}
                                        type="button"
                                        onClick={() => setViewer(name)}
                                        className={cn(
                                            'cursor-pointer rounded-full px-2.5 py-0.5 font-medium transition-all',
                                            viewer === name
                                                ? 'bg-white text-[#1D1D1F] shadow-xs'
                                                : 'text-[#6E6E73] hover:text-[#1D1D1F]',
                                        )}
                                    >
                                        {name}
                                    </button>
                                ))}
                            </div>
                        </div>

                        <div className="flex items-center gap-2">
                            <button
                                type="button"
                                onClick={() => setViewMode('coding')}
                                className={cn(
                                    'cursor-pointer rounded-full px-4 py-1.5 text-[12px] font-medium transition-all',
                                    viewMode === 'coding'
                                        ? 'bg-[#0071E3] text-white'
                                        : 'bg-[#E5F1FB] text-[#0071E3] hover:bg-[#D5E9FA]',
                                )}
                            >
                                {t('Active Coding', 'Кодинг')}
                            </button>
                            <button
                                type="button"
                                onClick={() => setViewMode('paper')}
                                className={cn(
                                    'cursor-pointer rounded-full px-4 py-1.5 text-[12px] font-medium transition-all',
                                    viewMode === 'paper'
                                        ? 'bg-[#0071E3] text-white'
                                        : 'bg-[#E5F1FB] text-[#0071E3] hover:bg-[#D5E9FA]',
                                )}
                            >
                                {t('On Paper', 'На бумаге')}
                            </button>
                            <Link
                                href="/mobile"
                                className="rounded-full bg-[#F5F5F7] px-3.5 py-1.5 text-[12px] font-medium text-[#1D1D1F] hover:bg-[#EAEAEF]"
                            >
                                {t('Mobile Tracker', 'Мобильный трекер')}
                            </Link>
                        </div>
                    </div>
                )}

                {/* Problem Tabs A..L */}
                {!fullscreenReader && (
                    <div className="mt-4 grid grid-cols-6 gap-2 sm:grid-cols-12">
                        {problems.map((p) => {
                            const isSelected = p.code === activeProblem?.code;
                            const isSolved = p.status === 'solved';
                            return (
                                <button
                                    key={p.id}
                                    type="button"
                                    onClick={() => setSelectedCode(p.code)}
                                    className={cn(
                                        'flex cursor-pointer items-center justify-center gap-1 rounded-xl border py-2 text-[13px] font-semibold transition-all',
                                        isSelected
                                            ? 'border-[#0071E3] bg-[#0071E3] text-white shadow-xs'
                                            : isSolved
                                              ? 'border-[#248A3D]/20 bg-[#E8F6EC] text-[#248A3D] hover:bg-[#DCF2E3]'
                                              : 'border-[#E5E5EA] bg-white text-[#1D1D1F] hover:bg-[#F5F5F7]',
                                    )}
                                >
                                    <span>{p.code}</span>
                                    {isSolved && <Check className="size-3.5" />}
                                </button>
                            );
                        })}
                    </div>
                )}

                {/* Main Content Grid */}
                {fullscreenReader && activeProblem ? (
                    /* 04B Fullscreen Problem Reader */
                    <div className="mt-5 rounded-[24px] border border-[#E5E5EA] bg-white p-7 sm:p-10">
                        <div className="flex flex-wrap items-center justify-between gap-4">
                            <span className="text-[12px] font-semibold tracking-[0.06em] text-[#0071E3] uppercase">
                                {t('PROBLEM', 'ЗАДАЧА')} {activeProblem.code} · {activeProblem.external_id}
                            </span>
                            <span className="font-mono text-[12px] text-[#6E6E73]">
                                {activeProblem.time_limit} · {activeProblem.memory_limit}
                            </span>
                        </div>

                        <div className="mt-4 flex flex-wrap items-center gap-3">
                            <PillButton
                                variant="soft"
                                onClick={() => setFullscreenReader(false)}
                                className="px-4 py-2 text-[12px]"
                            >
                                <Minimize2 className="size-3.5" />
                                {t('Exit Fullscreen', 'Выйти из полноэкранного режима')}
                            </PillButton>
                            <button
                                type="button"
                                onClick={() => window.print()}
                                className="inline-flex cursor-pointer items-center gap-1.5 text-[13px] font-medium text-[#0071E3] hover:underline"
                            >
                                <FileDown className="size-3.5" />
                                {t('Export PDF', 'Экспорт PDF')}
                            </button>
                        </div>

                        <h2 className="mt-6 text-[32px] font-semibold tracking-tight text-[#1D1D1F]">
                            {activeProblem.title}
                        </h2>
                        <p className="mt-4 text-[15px] leading-relaxed text-[#1D1D1F]">
                            {activeProblem.statement}
                        </p>

                        <h3 className="mt-7 text-[15px] font-semibold text-[#1D1D1F]">
                            {t('Input', 'Входные данные')}
                        </h3>
                        <p className="mt-1.5 text-[14px] text-[#6E6E73]">{activeProblem.input_spec}</p>

                        <h3 className="mt-6 text-[15px] font-semibold text-[#1D1D1F]">
                            {t('Output', 'Выходные данные')}
                        </h3>
                        <p className="mt-1.5 text-[14px] text-[#6E6E73]">{activeProblem.output_spec}</p>

                        <div className="mt-6 rounded-2xl bg-[#F5F5F7] px-4 py-3 font-mono text-[13px] text-[#1D1D1F]">
                            {activeProblem.constraints}
                        </div>

                        <h3 className="mt-7 text-[15px] font-semibold text-[#1D1D1F]">
                            {t('Sample 1', 'Пример 1')}
                        </h3>
                        <div className="mt-2 grid gap-4 rounded-2xl bg-[#F5F5F7] p-5 font-mono text-[13px] sm:grid-cols-2">
                            <div>
                                <div className="text-[11px] font-semibold text-[#8E8E93] uppercase">
                                    INPUT
                                </div>
                                <pre className="mt-2 whitespace-pre-wrap text-[#1D1D1F]">
                                    {activeProblem.sample_input}
                                </pre>
                            </div>
                            <div>
                                <div className="text-[11px] font-semibold text-[#8E8E93] uppercase">
                                    OUTPUT
                                </div>
                                <pre className="mt-2 whitespace-pre-wrap text-[#1D1D1F]">
                                    {activeProblem.sample_output}
                                </pre>
                            </div>
                        </div>
                    </div>
                ) : (
                    <div className="mt-5 grid gap-6 lg:grid-cols-12">
                        {/* Left Column: Problem Statement + Queue (or Scratch Notes in On-Paper mode) */}
                        <div className="space-y-6 lg:col-span-5">
                            {activeProblem && (
                                <div className="rounded-[24px] border border-[#E5E5EA] bg-white p-6">
                                    <div className="flex items-center justify-between text-[11px] font-semibold">
                                        <span className="tracking-[0.06em] text-[#0071E3] uppercase">
                                            {t('PROBLEM', 'ЗАДАЧА')} {activeProblem.code}
                                        </span>
                                        <span className="font-mono font-normal text-[#6E6E73]">
                                            {activeProblem.time_limit} · {activeProblem.memory_limit}
                                        </span>
                                    </div>

                                    <div className="mt-3 flex items-center gap-3">
                                        <PillButton
                                            variant="soft"
                                            onClick={() => setFullscreenReader(true)}
                                            className="px-4 py-1.5 text-[12px]"
                                        >
                                            <Expand className="size-3.5" />
                                            {t('Expand / Full Screen', 'На весь экран')}
                                        </PillButton>
                                        <button
                                            type="button"
                                            onClick={() => window.print()}
                                            className="cursor-pointer text-[12px] font-medium text-[#0071E3] hover:underline"
                                        >
                                            {t('Export PDF', 'Экспорт PDF')}
                                        </button>
                                    </div>

                                    <h2 className="mt-5 text-[24px] font-semibold tracking-tight text-[#1D1D1F]">
                                        {activeProblem.title}
                                    </h2>
                                    <p className="mt-2.5 text-[13px] leading-relaxed text-[#1D1D1F]">
                                        {activeProblem.statement}
                                    </p>

                                    <div className="mt-4">
                                        <div className="text-[12px] font-semibold text-[#1D1D1F]">
                                            {t('Input', 'Входные данные')}
                                        </div>
                                        <p className="mt-1 text-[12px] text-[#6E6E73]">
                                            {activeProblem.input_spec}
                                        </p>
                                    </div>

                                    <div className="mt-4">
                                        <div className="text-[12px] font-semibold text-[#1D1D1F]">
                                            {t('Output', 'Выходные данные')}
                                        </div>
                                        <p className="mt-1 text-[12px] text-[#6E6E73]">
                                            {activeProblem.output_spec}
                                        </p>
                                    </div>

                                    <div className="mt-4 rounded-xl bg-[#F5F5F7] px-3.5 py-2 font-mono text-[11px] text-[#1D1D1F]">
                                        {activeProblem.constraints}
                                    </div>

                                    <div className="mt-4">
                                        <div className="text-[12px] font-semibold text-[#1D1D1F]">
                                            {t('Sample 1', 'Пример 1')}
                                        </div>
                                        <div className="mt-2 grid grid-cols-2 gap-3 rounded-xl bg-[#F5F5F7] p-3.5 font-mono text-[12px]">
                                            <div>
                                                <div className="text-[10px] font-semibold text-[#8E8E93] uppercase">
                                                    INPUT
                                                </div>
                                                <pre className="mt-1 whitespace-pre-wrap text-[#1D1D1F]">
                                                    {activeProblem.sample_input}
                                                </pre>
                                            </div>
                                            <div>
                                                <div className="text-[10px] font-semibold text-[#8E8E93] uppercase">
                                                    OUTPUT
                                                </div>
                                                <pre className="mt-1 whitespace-pre-wrap text-[#1D1D1F]">
                                                    {activeProblem.sample_output}
                                                </pre>
                                            </div>
                                        </div>
                                    </div>
                                </div>
                            )}

                            {/* In Coding mode: Keyboard Queue card on left; in On-Paper mode: Private Scratch Notes */}
                            {viewMode === 'paper' ? (
                                <div className="rounded-[24px] border border-[#E5E5EA] bg-white p-6">
                                    <h3 className="text-[18px] font-semibold text-[#1D1D1F]">
                                        {t('Think it through before your turn.', 'Продумайте решение до своего слота.')}
                                    </h3>
                                    <div className="mt-1 text-[10px] font-semibold tracking-[0.06em] text-[#8E8E93] uppercase">
                                        {t('PRIVATE SCRATCH NOTES', 'ЛИЧНЫЕ ЧЕРНОВЫЕ ЗАМЕТКИ')} · {viewer.toUpperCase()}
                                    </div>

                                    <div className="mt-4 rounded-2xl bg-[#F5F5F7] p-4">
                                        <textarea
                                            value={notes}
                                            onChange={(e) => setNotes(e.target.value)}
                                            rows={4}
                                            className="w-full resize-none bg-transparent text-[13px] leading-relaxed text-[#1D1D1F] outline-none"
                                        />
                                        <div className="mt-2 flex justify-end">
                                            <button
                                                type="button"
                                                onClick={handleSaveNotes}
                                                className="cursor-pointer text-[11px] font-semibold text-[#0071E3] hover:underline"
                                            >
                                                {t('Save notes', 'Сохранить заметки')}
                                            </button>
                                        </div>
                                    </div>

                                    <div className="mt-4 space-y-2">
                                        {checklist.map((item) => (
                                            <label
                                                key={item.id}
                                                className="flex cursor-pointer items-center gap-2.5 text-[13px]"
                                            >
                                                <input
                                                    type="checkbox"
                                                    checked={item.done}
                                                    onChange={() => handleToggleCheck(item.id)}
                                                    className="size-4 rounded accent-[#248A3D]"
                                                />
                                                <span
                                                    className={
                                                        item.done ? 'text-[#248A3D]' : 'text-[#6E6E73]'
                                                    }
                                                >
                                                    {item.text}
                                                </span>
                                            </label>
                                        ))}
                                    </div>
                                </div>
                            ) : (
                                <div className="rounded-[24px] border border-[#E5E5EA] bg-white p-6">
                                    <div className="flex items-center justify-between">
                                        <h3 className="text-[16px] font-semibold text-[#1D1D1F]">
                                            {t('Keyboard queue', 'Очередь к клавиатуре')}
                                        </h3>
                                        <span className="font-mono text-[11px] text-[#8E8E93]">
                                            {room.queue_strategy}
                                        </span>
                                    </div>

                                    <div className="mt-4 space-y-2.5">
                                        {room.queue_entries.map((entry) => (
                                            <QueueSlotCard
                                                key={entry.id}
                                                position={entry.position}
                                                name={entry.member_name}
                                                statusLabel={modeLabel(entry.mode)}
                                                time={formatDuration(
                                                    entry.status === 'active'
                                                        ? slotSeconds
                                                        : entry.remaining_seconds,
                                                )}
                                                active={entry.status === 'active'}
                                            />
                                        ))}
                                    </div>

                                    <div className="mt-5 flex flex-wrap items-center gap-3">
                                        <PillButton
                                            variant="soft"
                                            onClick={handleRequestTurn}
                                            className="px-4 py-2 text-[12px]"
                                        >
                                            {t('Request turn', 'Запросить слот')}
                                        </PillButton>
                                        <button
                                            type="button"
                                            onClick={handleReleaseControl}
                                            className="cursor-pointer text-[12px] font-medium text-[#0071E3] hover:underline"
                                        >
                                            {t('Hand off keyboard', 'Передать клавиатуру')}
                                        </button>
                                    </div>

                                    <p className="mt-4 text-[11px] leading-relaxed text-[#8E8E93]">
                                        {room.slot_duration_minutes}-{t('minute slots', 'мин. слоты')} ·{' '}
                                        {room.grace_period_seconds}-{t('second grace', 'сек. буфер')}.{' '}
                                        {t(
                                            'Overdue time is attributed to the active holder.',
                                            'Перерасход времени записывается на текущего владельца.',
                                        )}
                                    </p>
                                </div>
                            )}
                        </div>

                        {/* Right Column: Code Editor OR On-Paper Right Panel */}
                        <div className="space-y-6 lg:col-span-7">
                            {viewMode === 'paper' ? (
                                /* 04A Right Column */
                                <>
                                    <div className="rounded-[24px] border border-[#E5E5EA] bg-white p-6">
                                        <div className="flex items-center justify-between">
                                            <h3 className="text-[16px] font-semibold text-[#1D1D1F]">
                                                {t('Keyboard queue', 'Очередь к клавиатуре')}
                                            </h3>
                                            <span className="font-mono text-[11px] text-[#8E8E93]">
                                                {room.queue_strategy}
                                            </span>
                                        </div>
                                        <div className="mt-4 space-y-2.5">
                                            {room.queue_entries.map((entry) => (
                                                <QueueSlotCard
                                                    key={entry.id}
                                                    position={entry.position}
                                                    name={entry.member_name}
                                                    statusLabel={modeLabel(entry.mode)}
                                                    time={formatDuration(
                                                        entry.status === 'active'
                                                            ? slotSeconds
                                                            : entry.remaining_seconds,
                                                    )}
                                                    active={entry.status === 'active'}
                                                />
                                            ))}
                                        </div>
                                        <div className="mt-5 flex items-center gap-4">
                                            <PillButton
                                                variant="soft"
                                                onClick={handleRequestTurn}
                                                className="px-4 py-2 text-[12px]"
                                            >
                                                {t('Request turn', 'Запросить слот')}
                                            </PillButton>
                                            <Link
                                                href="/team/create"
                                                className="text-[12px] font-medium text-[#0071E3] hover:underline"
                                            >
                                                {t('Queue rules', 'Правила очереди')}
                                            </Link>
                                        </div>
                                    </div>

                                    <div className="rounded-[24px] border border-[#E5E5EA] bg-white p-6">
                                        <h3 className="text-[20px] font-semibold text-[#1D1D1F]">
                                            {t('Paper first. Keyboard when ready.', 'Сначала на бумаге. Клавиатура — по готовности.')}
                                        </h3>
                                        <p className="mt-2 text-[13px] text-[#6E6E73]">
                                            {t(
                                                `The solution editor is collapsed in On Paper mode. ${room.active_holder_name} keeps the single-PC lock.`,
                                                `Редактор скрыт в режиме «На бумаге». ${room.active_holder_name} удерживает блокировку ПК.`,
                                            )}
                                        </p>
                                        <div className="mt-5 flex flex-wrap gap-3">
                                            <PillButton onClick={handleRequestTurn}>
                                                {t('Request Keyboard Slot', 'Запросить слот клавиатуры')}
                                            </PillButton>
                                            <PillButton
                                                variant="soft"
                                                onClick={() => setViewMode('coding')}
                                            >
                                                {t('Switch to Active Coding', 'Перейти к кодингу')}
                                            </PillButton>
                                        </div>
                                        <p className="mt-4 text-[11px] text-[#8E8E93]">
                                            {t(
                                                'Switching views does not transfer control. Editing unlocks only when your slot begins.',
                                                'Переключение вида не передаёт управление. Редактор разблокируется только в ваш слот.',
                                            )}
                                        </p>
                                    </div>

                                    <div className="rounded-[24px] bg-[#E5F1FB] p-6">
                                        <div className="text-[15px] font-semibold text-[#0071E3]">
                                            {t('Stay in the round.', 'Оставайтесь в ритме раунда.')}
                                        </div>
                                        <p className="mt-1 text-[13px] text-[#1D1D1F]/80">
                                            {t(
                                                'The problem, team queue and countdown remain live while you work on paper.',
                                                'Условие задачи, очередь команды и таймеры обновляются в реальном времени.',
                                            )}
                                        </p>
                                    </div>
                                </>
                            ) : (
                                /* 04 Coding View Right Column */
                                <>
                                    <div className="rounded-[24px] border border-[#E5E5EA] bg-white p-6">
                                        <div className="flex flex-wrap items-center justify-between gap-3">
                                            <span className="font-mono text-[14px] font-semibold text-[#1D1D1F]">
                                                solution.cpp
                                            </span>
                                            <div className="flex items-center gap-2.5">
                                                <select
                                                    value={language}
                                                    onChange={(e) => setLanguage(e.target.value)}
                                                    className="cursor-pointer rounded-full bg-[#F5F5F7] px-3 py-1.5 text-[12px] font-medium text-[#0071E3] outline-none"
                                                >
                                                    <option value="C++20">C++20</option>
                                                    <option value="Python 3">Python 3</option>
                                                    <option value="Rust">Rust</option>
                                                </select>
                                                <PillButton
                                                    variant="soft"
                                                    onClick={handleRunSamples}
                                                    className="px-4 py-1.5 text-[12px]"
                                                >
                                                    <Play className="size-3" />
                                                    {t('Run samples', 'Тесты')}
                                                </PillButton>
                                                <PillButton
                                                    onClick={handleSubmit}
                                                    disabled={!isHolder}
                                                    className="px-4 py-1.5 text-[12px]"
                                                >
                                                    <Send className="size-3" />
                                                    {t('Submit to Mirror', 'Отправить в зеркало')}
                                                </PillButton>
                                            </div>
                                        </div>

                                        <div className="mt-4">
                                            <CodeEditorLockBanner
                                                locked={!isHolder}
                                                message={
                                                    isHolder
                                                        ? t(
                                                              `Your slot: ${formatDuration(slotSeconds)} left · Exclusive editor access`,
                                                              `Ваш слот: осталось ${formatDuration(slotSeconds)} · Эксклюзивный доступ`,
                                                          )
                                                        : t(
                                                              `Read-Only · ${room.active_holder_name} holds the keyboard (${formatDuration(slotSeconds)} left)`,
                                                              `Только чтение · ${room.active_holder_name} за клавиатурой (${formatDuration(slotSeconds)})`,
                                                          )
                                                }
                                            />
                                        </div>

                                        {/* Code Editor Box */}
                                        <div className="mt-4 flex overflow-hidden rounded-2xl border border-[#E5E5EA] bg-[#FAFAFC] font-mono text-[13px]">
                                            <div className="select-none border-r border-[#E5E5EA] bg-[#F5F5F7] px-3 py-3 text-right text-[12px] leading-6 text-[#8E8E93]">
                                                {Array.from({ length: lineCount }, (_, i) => (
                                                    <div key={i}>{i + 1}</div>
                                                ))}
                                            </div>
                                            <textarea
                                                value={code}
                                                onChange={(e) => setCode(e.target.value)}
                                                readOnly={!isHolder}
                                                spellCheck={false}
                                                rows={18}
                                                className="w-full resize-none bg-transparent p-3 font-mono text-[13px] leading-6 text-[#1D1D1F] outline-none"
                                            />
                                        </div>

                                        <div className="mt-4 flex flex-wrap items-center justify-between gap-3">
                                            <div className="text-[12px] text-[#248A3D]">
                                                <div className="font-medium">
                                                    {room.active_holder_name} · {t('active owner', 'активный владелец')}
                                                </div>
                                                <div className="text-[#6E6E73]">
                                                    {t(
                                                        'Changes sync instantly to your team.',
                                                        'Изменения мгновенно синхронизируются с командой.',
                                                    )}
                                                </div>
                                            </div>
                                            <PillButton
                                                variant="soft"
                                                onClick={handleReleaseControl}
                                                className="px-4 py-2 text-[12px]"
                                            >
                                                {t('Release / Pass Control', 'Передать управление')}
                                            </PillButton>
                                        </div>

                                        {sampleResult && (
                                            <div
                                                className={cn(
                                                    'mt-4 flex items-center justify-between rounded-xl px-4 py-2.5 text-[12px] font-medium',
                                                    sampleResult.passed
                                                        ? 'bg-[#E8F6EC] text-[#248A3D]'
                                                        : 'bg-[#FFECEE] text-[#D70015]',
                                                )}
                                            >
                                                <span>✓ {sampleResult.message}</span>
                                                <span className="font-mono text-[#6E6E73]">
                                                    {sampleResult.runtime_ms} ms · {sampleResult.memory_mb}
                                                </span>
                                            </div>
                                        )}
                                    </div>

                                    {/* Teammate Read-Only Preview Card (bottom right in Figma 04) */}
                                    <div className="rounded-[24px] border border-[#E5E5EA] bg-white p-6">
                                        <div className="flex items-center justify-between">
                                            <span className="text-[11px] font-semibold tracking-[0.06em] text-[#6E6E73] uppercase">
                                                {t('ELENA & MARCUS / TEAMMATE VIEW', 'ELENA И MARCUS / ВИД КОМАНДЫ')}
                                            </span>
                                            <StatusPill variant="locked" label={t('LOCKED', 'БЛОК')} />
                                        </div>

                                        <div className="mt-3">
                                            <CodeEditorLockBanner
                                                locked
                                                message={t(
                                                    `Read-Only · ${room.active_holder_name} holds the single-PC keyboard slot (${formatDuration(slotSeconds)} left)`,
                                                    `Только чтение · ${room.active_holder_name} за клавиатурой (${formatDuration(slotSeconds)})`,
                                                )}
                                            />
                                        </div>

                                        <pre className="mt-3 overflow-x-auto rounded-xl bg-[#F5F5F7] p-3.5 font-mono text-[12px] leading-6 text-[#6E6E73]">
                                            {code.split('\n').slice(0, 4).join('\n')}
                                        </pre>

                                        <div className="mt-4 flex items-center justify-between">
                                            <span className="text-[12px] text-[#6E6E73]">
                                                <Lock className="mr-1 inline size-3.5" />
                                                {t(
                                                    'Read and discuss. Editing and submissions are locked.',
                                                    'Чтение и обсуждение. Редактирование и отправка заблокированы.',
                                                )}
                                            </span>
                                            <PillButton
                                                variant="soft"
                                                onClick={handleRequestTurn}
                                                className="px-4 py-1.5 text-[12px]"
                                            >
                                                {t('Request Next Slot', 'Запросить следующий слот')}
                                            </PillButton>
                                        </div>
                                    </div>
                                </>
                            )}
                        </div>
                    </div>
                )}

                {/* Bottom Status Bar */}
                <div className="mt-8 flex flex-wrap items-center justify-between gap-3 border-t border-[#E5E5EA] pt-4 text-[11px] text-[#8E8E93]">
                    <div>● Reverb {t('connected', 'подключено')} · {t('Last saved just now', 'Сохранено только что')}</div>
                    <div className="font-medium text-[#248A3D]">
                        {t('Practice Mirror Only — No Rating Risk', 'Только зеркало практики — без риска рейтинга')}
                    </div>
                </div>
            </main>
        </div>
    );
}
