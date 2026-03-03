import { cn } from '@/lib/utils'

export type WorkStatus = 'idle' | 'working' | 'paused'

export const STATUS_CONFIG: Record<
  WorkStatus,
  { dot: string; bg: string; border: string; text: string; label: string }
> = {
  idle: {
    dot: 'bg-on-canvas-dim',
    bg: 'bg-on-canvas/4',
    border: 'border-card-border',
    text: 'text-on-canvas-dim',
    label: 'Sin jornada',
  },
  working: {
    dot: 'bg-status-work animate-status-ring',
    bg: 'bg-status-work/10',
    border: 'border-status-work/25',
    text: 'text-status-work',
    label: 'Trabajando',
  },
  paused: {
    dot: 'bg-status-pause animate-pulse-slow',
    bg: 'bg-status-pause/10',
    border: 'border-status-pause/25',
    text: 'text-status-pause',
    label: 'En pausa',
  },
}

interface StatusBadgeProps {
  status: WorkStatus
  className?: string
}

export function StatusBadge({ status, className }: StatusBadgeProps) {
  const cfg = STATUS_CONFIG[status]
  return (
    <div
      className={cn(
        'inline-flex items-center gap-2 rounded-full px-3 py-1.5 border',
        cfg.bg,
        cfg.border,
        className
      )}
    >
      <div className={cn('h-1.5 w-1.5 rounded-full shrink-0', cfg.dot)} />
      <span
        className={cn(
          'text-[11px] font-mono font-semibold uppercase tracking-widest',
          cfg.text
        )}
      >
        {cfg.label}
      </span>
    </div>
  )
}
