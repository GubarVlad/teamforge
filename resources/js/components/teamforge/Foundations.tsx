import React from 'react';
import { cn } from '@/lib/utils';

export type StatusVariant = 'free' | 'occupied' | 'overdue' | 'locked';

const STATUS_STYLES: Record<StatusVariant, { bg: string; text: string; dot: string }> = {
    free: { bg: 'bg-[#E8F6EC]', text: 'text-[#248A3D]', dot: 'bg-[#248A3D]' },
    occupied: { bg: 'bg-[#E5F1FB]', text: 'text-[#0071E3]', dot: 'bg-[#0071E3]' },
    overdue: { bg: 'bg-[#FFF5E5]', text: 'text-[#B25000]', dot: 'bg-[#B25000]' },
    locked: { bg: 'bg-[#FFECEE]', text: 'text-[#D70015]', dot: 'bg-[#D70015]' },
};

export function StatusPill({
    variant = 'occupied',
    label,
    className,
}: {
    variant?: StatusVariant;
    label: string;
    className?: string;
}) {
    const style = STATUS_STYLES[variant];
    return (
        <span
            className={cn(
                'inline-flex items-center gap-1.5 rounded-full px-3 py-1 text-[11px] font-semibold tracking-[0.04em] uppercase',
                style.bg,
                style.text,
                className,
            )}
        >
            <span className={cn('size-1.5 rounded-full', style.dot)} />
            {label}
        </span>
    );
}

export function PillButton({
    variant = 'primary',
    className,
    children,
    ...props
}: React.ButtonHTMLAttributes<HTMLButtonElement> & {
    variant?: 'primary' | 'soft' | 'secondary' | 'ghost';
}) {
    const variants = {
        primary: 'bg-[#0071E3] text-white hover:bg-[#0062C4] active:scale-[0.99]',
        soft: 'bg-[#E5F1FB] text-[#0071E3] hover:bg-[#D5E9FA]',
        secondary: 'bg-[#F5F5F7] text-[#1D1D1F] hover:bg-[#EAEAEF]',
        ghost: 'bg-transparent text-[#0071E3] hover:bg-[#E5F1FB]/60',
    };

    return (
        <button
            className={cn(
                'inline-flex cursor-pointer items-center justify-center gap-2 rounded-full px-5 py-2.5 text-[13px] font-medium transition-all disabled:cursor-not-allowed disabled:opacity-50',
                variants[variant],
                className,
            )}
            {...props}
        >
            {children}
        </button>
    );
}

export function StatCard({
    label,
    value,
    subtitle,
    subtitleTone = 'muted',
    className,
}: {
    label: string;
    value: string | number;
    subtitle?: string;
    subtitleTone?: 'muted' | 'green' | 'amber' | 'blue';
    className?: string;
}) {
    const tones = {
        muted: 'text-[#6E6E73]',
        green: 'text-[#248A3D]',
        amber: 'text-[#B25000]',
        blue: 'text-[#0071E3]',
    };

    return (
        <div
            className={cn(
                'rounded-2xl border border-[#E5E5EA] bg-white p-5 shadow-[0_1px_2px_rgba(0,0,0,0.03)]',
                className,
            )}
        >
            <div className="text-[12px] font-medium text-[#6E6E73]">{label}</div>
            <div className="mt-2 font-mono text-[28px] font-semibold tracking-tight text-[#1D1D1F]">
                {value}
            </div>
            {subtitle && (
                <div className={cn('mt-1.5 text-[12px]', tones[subtitleTone])}>{subtitle}</div>
            )}
        </div>
    );
}

export function QueueSlotCard({
    position,
    name,
    statusLabel,
    time,
    active = false,
}: {
    position: number;
    name: string;
    statusLabel: string;
    time: string;
    active?: boolean;
}) {
    const posStr = String(position).padStart(2, '0');
    return (
        <div
            className={cn(
                'flex items-center justify-between rounded-xl px-4 py-3 text-[13px] transition-colors',
                active
                    ? 'bg-[#E8F6EC] text-[#1D1D1F]'
                    : 'bg-[#F5F5F7] text-[#1D1D1F]',
            )}
        >
            <div className="flex items-center gap-3">
                <span className="font-mono text-[12px] text-[#8E8E93]">{posStr}</span>
                <span className="font-medium">
                    {name} · <span className="font-normal text-[#6E6E73]">{statusLabel}</span>
                </span>
            </div>
            <span
                className={cn(
                    'font-mono text-[12px] font-medium',
                    active ? 'text-[#248A3D]' : 'text-[#6E6E73]',
                )}
            >
                {time}
            </span>
        </div>
    );
}

export function CodeEditorLockBanner({
    locked,
    message,
    rightText,
}: {
    locked: boolean;
    message: string;
    rightText?: string;
}) {
    return (
        <div
            className={cn(
                'flex items-center justify-between rounded-xl px-4 py-2.5 text-[12px] font-medium',
                locked
                    ? 'bg-[#FFECEE] text-[#D70015]'
                    : 'bg-[#E8F6EC] text-[#248A3D]',
            )}
        >
            <div className="flex items-center gap-2">
                <span
                    className={cn(
                        'size-1.5 rounded-full',
                        locked ? 'bg-[#D70015]' : 'bg-[#248A3D]',
                    )}
                />
                <span>{message}</span>
            </div>
            {rightText && <span className="font-mono">{rightText}</span>}
        </div>
    );
}

export function ToggleSwitch({
    checked,
    onChange,
    label,
    description,
}: {
    checked: boolean;
    onChange: (next: boolean) => void;
    label: string;
    description?: string;
}) {
    return (
        <div className="flex items-center justify-between gap-4 py-2.5">
            <div>
                <div className="text-[14px] font-medium text-[#1D1D1F]">{label}</div>
                {description && (
                    <div className="text-[12px] text-[#6E6E73]">{description}</div>
                )}
            </div>
            <button
                type="button"
                role="switch"
                aria-checked={checked}
                onClick={() => onChange(!checked)}
                className={cn(
                    'relative inline-flex h-[26px] w-[46px] shrink-0 cursor-pointer items-center rounded-full p-0.5 transition-colors',
                    checked ? 'bg-[#28CD41]' : 'bg-[#D2D2D7]',
                )}
            >
                <span
                    className={cn(
                        'inline-block size-[22px] rounded-full bg-white shadow-sm transition-transform',
                        checked ? 'translate-x-[20px]' : 'translate-x-0',
                    )}
                />
            </button>
        </div>
    );
}
