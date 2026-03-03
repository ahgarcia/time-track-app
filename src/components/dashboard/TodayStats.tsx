import { Coffee, Clock, Target } from 'lucide-react'
import { cn, formatHours, splitDuration } from '@/lib/utils'
import { Card } from '@/components/ui/Card'
import type { WorkStatus } from '@/components/ui/Badge'

// ─── Shared stat card shell ───────────────────────────────────────────────────

interface StatCardProps {
  label: string
  icon: React.ReactNode
  children: React.ReactNode
  className?: string
}

function StatCard({ label, icon, children, className }: StatCardProps) {
  return (
    <Card className={cn('flex flex-col gap-3', className)}>
      <div className="flex items-center gap-1.5">
        <span className="text-on-canvas-dim">{icon}</span>
        <p className="text-[10px] text-on-canvas-dim uppercase tracking-widest font-mono">
          {label}
        </p>
      </div>
      {children}
    </Card>
  )
}

// ─── Big metric display ───────────────────────────────────────────────────────

interface MetricProps {
  main: string
  sub?: string
  mainColor?: string
  subOpacity?: number
}

function Metric({ main, sub, mainColor = 'text-on-canvas', subOpacity = 0.35 }: MetricProps) {
  return (
    <div className="flex items-baseline leading-none">
      <span
        className={cn('font-mono font-bold tabular-nums', mainColor)}
        style={{ fontSize: '2.2rem', letterSpacing: '-0.025em' }}
      >
        {main}
      </span>
      {sub && (
        <span
          className={cn('font-mono font-bold tabular-nums', mainColor)}
          style={{ fontSize: '1.35rem', letterSpacing: '-0.02em', opacity: subOpacity }}
        >
          {sub}
        </span>
      )}
    </div>
  )
}

// ─── Props ────────────────────────────────────────────────────────────────────

interface TodayStatsProps {
  status: WorkStatus
  elapsedSeconds: number
  pauseSeconds: number
  clockInTime?: string
  /** Daily goal in seconds — default 8h */
  dailyGoalSeconds?: number
}

// ─── Component ────────────────────────────────────────────────────────────────

export function TodayStats({
  status,
  elapsedSeconds,
  pauseSeconds,
  clockInTime,
  dailyGoalSeconds = 28800,
}: TodayStatsProps) {
  const { main: pauseMain, sub: pauseSub } = splitDuration(pauseSeconds)

  const remainingSeconds = Math.max(0, dailyGoalSeconds - elapsedSeconds)
  const goalReached = remainingSeconds === 0
  const remainingLabel = goalReached
    ? '¡Objetivo cumplido!'
    : formatHours(remainingSeconds / 3600)

  return (
    <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">

      {/* Card 1 — Pause time */}
      <StatCard label="En pausa" icon={<Coffee className="h-3.5 w-3.5" />}>
        <Metric
          main={pauseMain}
          sub={pauseSub}
          mainColor={pauseSeconds > 0 ? 'text-status-pause' : 'text-on-canvas-dim'}
          subOpacity={0.38}
        />
        <p className="text-xs text-on-canvas-dim">tiempo acumulado hoy</p>
      </StatCard>

      {/* Card 2 — Clock-in time */}
      <StatCard label="Inicio de día" icon={<Clock className="h-3.5 w-3.5" />}>
        {clockInTime ? (
          <>
            <Metric main={clockInTime} />
            <p className="text-xs text-on-canvas-dim">hora de entrada</p>
          </>
        ) : (
          <>
            <span
              className="font-mono font-bold text-on-canvas-dim tabular-nums"
              style={{ fontSize: '2.2rem', letterSpacing: '-0.025em' }}
            >
              —
            </span>
            <p className="text-xs text-on-canvas-dim">
              {status === 'idle' ? 'sin jornada activa' : 'jornada activa'}
            </p>
          </>
        )}
      </StatCard>

      {/* Card 3 — Remaining to goal */}
      <StatCard label="Tiempo restante" icon={<Target className="h-3.5 w-3.5" />}>
        {goalReached ? (
          <>
            <span
              className="font-syne font-bold text-accent-dim"
              style={{ fontSize: '1.5rem', lineHeight: 1.1 }}
            >
              ¡Meta!
            </span>
            <p className="text-xs text-accent-dim">objetivo de 8h completado</p>
          </>
        ) : (
          <>
            <span
              className="font-mono font-bold tabular-nums text-on-canvas"
              style={{ fontSize: '2.2rem', letterSpacing: '-0.025em', lineHeight: 1 }}
            >
              {remainingLabel}
            </span>
            <p className="text-xs text-on-canvas-dim">para completar 8h</p>
          </>
        )}
      </StatCard>
    </div>
  )
}
