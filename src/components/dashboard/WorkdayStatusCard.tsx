import { useState } from 'react'
import { Play, Square, Coffee, Utensils, MoreHorizontal, ChevronDown } from 'lucide-react'
import { cn, splitDuration } from '@/lib/utils'
import { Button } from '@/components/ui/Button'
import { StatusBadge, type WorkStatus } from '@/components/ui/Badge'
import type { PauseType } from '@/types'

// ─── Copy per UI state ────────────────────────────────────────────────────────

const COPY = {
  idle: {
    context: 'Aún no has iniciado tu día',
    primaryAction: 'Empezar mi día',
  },
  working: {
    context: 'Tiempo activo de hoy',
    pauseAction: 'Pausar',
    stopAction: 'Terminar por hoy',
  },
  paused: {
    context: 'Llevas en pausa',
    resumeAction: 'Retomar trabajo',
    stopAction: 'Terminar por hoy',
  },
} as const

// ─── Visual tokens per state ──────────────────────────────────────────────────

const CARD_BORDER: Record<WorkStatus, string> = {
  idle: 'border-card-border',
  working: 'border-status-work/20',
  paused: 'border-status-pause/20',
}

const GLOW: Record<WorkStatus, string> = {
  idle: 'bg-accent/3',
  working: 'bg-status-work/6',
  paused: 'bg-status-pause/8',
}

const TIMER_COLOR: Record<WorkStatus, string> = {
  idle: 'text-on-canvas-dim',
  working: 'text-on-canvas',
  paused: 'text-status-pause',
}

// ─── Pause option definitions ─────────────────────────────────────────────────

const PAUSE_OPTIONS: { type: PauseType; label: string; icon: React.ReactNode }[] = [
  { type: 'meal', label: 'Comida', icon: <Utensils className="h-4 w-4" /> },
  { type: 'break', label: 'Descanso', icon: <Coffee className="h-4 w-4" /> },
  { type: 'other', label: 'Otra pausa', icon: <MoreHorizontal className="h-4 w-4" /> },
]

// ─── Props ────────────────────────────────────────────────────────────────────

interface WorkdayStatusCardProps {
  status: WorkStatus
  elapsedSeconds: number
  pauseSeconds: number
  clockInTime?: string
  pauseStartTime?: string
  loading: string | null
  /** Target in seconds — default 8h */
  dailyGoalSeconds?: number
  onClockIn: () => void
  onClockOut: () => void
  onPause: (type: PauseType) => void
  onResume: () => void
}

// ─── Component ────────────────────────────────────────────────────────────────

export function WorkdayStatusCard({
  status,
  elapsedSeconds,
  pauseSeconds,
  clockInTime,
  pauseStartTime,
  loading,
  dailyGoalSeconds = 28800,
  onClockIn,
  onClockOut,
  onPause,
  onResume,
}: WorkdayStatusCardProps) {
  const [showPauseMenu, setShowPauseMenu] = useState(false)

  const displaySeconds = status === 'paused' ? pauseSeconds : elapsedSeconds
  const { main: timerMain, sub: timerSub } = splitDuration(displaySeconds)
  const dailyPct = Math.min(Math.round((elapsedSeconds / dailyGoalSeconds) * 100), 100)

  return (
    <div
      className={cn(
        'rounded-2xl border bg-card shadow-card relative',
        CARD_BORDER[status]
      )}
    >
      {/* Ambient glow — inner container so parent stays overflow-visible for dropdown */}
      <div className="absolute inset-0 rounded-2xl overflow-hidden pointer-events-none">
        <div
          className={cn(
            'absolute -right-12 -top-12 h-72 w-72 rounded-full blur-3xl',
            GLOW[status]
          )}
        />
      </div>

      <div className="relative p-7">
        {/* ── Row 1: Status badge + clock-in ── */}
        <div className="flex items-start justify-between mb-7">
          <StatusBadge status={status} />
          {clockInTime && status !== 'idle' && (
            <div className="text-right">
              <p className="text-[10px] text-on-canvas-dim uppercase tracking-wider mb-0.5">
                Entrada
              </p>
              <p className="font-mono text-sm font-bold text-on-canvas">{clockInTime}</p>
            </div>
          )}
        </div>

        {/* ── Timer ── */}
        <div className="mb-6">
          <p className="text-[10px] text-on-canvas-dim uppercase tracking-widest mb-3 font-mono">
            {COPY[status].context}
          </p>
          <div className={cn('flex items-baseline leading-none', TIMER_COLOR[status])}>
            <span
              className="font-mono font-bold tabular-nums"
              style={{ fontSize: '5rem', letterSpacing: '-0.035em' }}
            >
              {status === 'idle' ? '00:00' : timerMain}
            </span>
            <span
              className="font-mono font-bold tabular-nums"
              style={{ fontSize: '3rem', letterSpacing: '-0.025em', opacity: 0.28 }}
            >
              {status === 'idle' ? ':00' : timerSub}
            </span>
          </div>
          {status === 'paused' && pauseStartTime && (
            <p className="text-xs text-on-canvas-dim font-mono mt-2">
              Pausa desde {pauseStartTime}
            </p>
          )}
        </div>

        {/* ── Daily progress bar ── */}
        <div className="mb-7">
          <div className="flex items-center justify-between mb-2">
            <span className="text-[11px] text-on-canvas-dim">Progreso del día</span>
            <span className="text-[11px] font-mono font-semibold text-on-canvas">
              {dailyPct}% de 8h
            </span>
          </div>
          <div className="h-1.5 rounded-full bg-canvas overflow-hidden">
            <div
              className="h-full rounded-full bg-accent transition-all duration-500"
              style={{ width: `${dailyPct}%` }}
            />
          </div>
        </div>

        {/* ── Actions ── */}
        <div className="flex flex-wrap gap-3">
          {status === 'idle' && (
            <Button
              variant="primary"
              size="lg"
              loading={loading === 'clockIn'}
              leftIcon={<Play className="h-4 w-4" fill="currentColor" />}
              onClick={onClockIn}
            >
              {COPY.idle.primaryAction}
            </Button>
          )}

          {status === 'working' && (
            <>
              {/* Pause dropdown */}
              <div className="relative">
                <Button
                  variant="secondary"
                  size="lg"
                  disabled={!!loading}
                  leftIcon={<Coffee className="h-4 w-4" />}
                  onClick={() => setShowPauseMenu((v) => !v)}
                >
                  {COPY.working.pauseAction}
                  <ChevronDown
                    className={cn(
                      'h-3.5 w-3.5 ml-1 transition-transform',
                      showPauseMenu && 'rotate-180'
                    )}
                  />
                </Button>

                {showPauseMenu && (
                  <>
                    <div
                      className="fixed inset-0 z-30"
                      onClick={() => setShowPauseMenu(false)}
                    />
                    <div className="absolute left-0 top-full mt-2 z-40 rounded-2xl border border-card-border bg-card p-1.5 shadow-card-md animate-scale-in min-w-[180px]">
                      {PAUSE_OPTIONS.map(({ type, label, icon }) => (
                        <button
                          key={type}
                          onClick={() => {
                            setShowPauseMenu(false)
                            onPause(type)
                          }}
                          className="flex w-full items-center gap-3 rounded-xl px-3.5 py-2.5 text-sm text-on-canvas-mid hover:bg-canvas hover:text-on-canvas transition-colors"
                        >
                          <span className="text-on-canvas-dim">{icon}</span>
                          {label}
                        </button>
                      ))}
                    </div>
                  </>
                )}
              </div>

              <Button
                variant="danger"
                size="lg"
                disabled={!!loading}
                leftIcon={<Square className="h-4 w-4" fill="currentColor" />}
                onClick={onClockOut}
              >
                {COPY.working.stopAction}
              </Button>
            </>
          )}

          {status === 'paused' && (
            <>
              <Button
                variant="primary"
                size="lg"
                loading={loading === 'resume'}
                leftIcon={<Play className="h-4 w-4" fill="currentColor" />}
                onClick={onResume}
              >
                {COPY.paused.resumeAction}
              </Button>
              <Button
                variant="danger"
                size="lg"
                disabled={!!loading}
                leftIcon={<Square className="h-4 w-4" fill="currentColor" />}
                onClick={onClockOut}
              >
                {COPY.paused.stopAction}
              </Button>
            </>
          )}
        </div>
      </div>
    </div>
  )
}
