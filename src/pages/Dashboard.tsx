import { useState, useMemo } from 'react'
import { format, subDays } from 'date-fns'
import { es } from 'date-fns/locale'
import {
  Play,
  Square,
  Coffee,
  Utensils,
  MoreHorizontal,
  Zap,
  Activity,
  Clock,
  Loader2,
  RefreshCw,
} from 'lucide-react'
import {
  BarChart,
  Bar,
  Cell,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
  PieChart,
  Pie,
} from 'recharts'
import { useTimeTracking } from '@/contexts/TimeTrackingContext'
import { useAuth } from '@/contexts/AuthContext'
import { useTheme } from '@/contexts/ThemeContext'
import { useWeeklyStats } from '@/hooks/useStats'
import { useTimeEntries } from '@/hooks/useTimeEntries'
import { useToast } from '@/contexts/ToastContext'
import { cn, formatDuration, formatHours, formatTime } from '@/lib/utils'
import { ConfirmModal } from '@/components/ui/Modal'
import { calcWorkedHours } from '@/lib/calculations'
import type { PauseType } from '@/types'

// ─── Status config ────────────────────────────────────────────────────────────

const STATUS = {
  idle: {
    label: 'Fuera de jornada',
    dot: 'bg-on-canvas-dim',
    pill: 'bg-on-canvas-dim/10 text-on-canvas-mid border border-on-canvas-dim/10',
  },
  working: {
    label: 'Trabajando',
    dot: 'bg-status-work animate-status-ring',
    pill: 'bg-status-work/10 text-status-work border border-status-work/20',
  },
  paused: {
    label: 'En pausa',
    dot: 'bg-status-pause animate-pulse-slow',
    pill: 'bg-status-pause/10 text-status-pause border border-status-pause/20',
  },
} as const

// ─── Pause options ────────────────────────────────────────────────────────────

const PAUSE_OPTIONS: { type: PauseType; label: string; icon: React.ReactNode }[] = [
  { type: 'meal', label: 'Comida', icon: <Utensils className="h-4 w-4" /> },
  { type: 'break', label: 'Descanso', icon: <Coffee className="h-4 w-4" /> },
  { type: 'other', label: 'Otra', icon: <MoreHorizontal className="h-4 w-4" /> },
]

// ─── Progress ring (Actividad card) ───────────────────────────────────────────

function ProgressRing({
  value,
  max,
  size = 64,
  strokeWidth = 6,
}: {
  value: number
  max: number
  size?: number
  strokeWidth?: number
}) {
  const r = (size - strokeWidth) / 2
  const circumference = 2 * Math.PI * r
  const pct = Math.min(value / Math.max(max, 1), 1)
  return (
    <svg width={size} height={size} className="shrink-0">
      <circle cx={size / 2} cy={size / 2} r={r} fill="none" className="stroke-card-border" strokeWidth={strokeWidth} />
      <circle
        cx={size / 2} cy={size / 2} r={r}
        fill="none" stroke="#7C3AED" strokeWidth={strokeWidth}
        strokeDasharray={circumference}
        strokeDashoffset={circumference * (1 - pct)}
        strokeLinecap="round"
        transform={`rotate(-90 ${size / 2} ${size / 2})`}
        className="transition-all duration-700"
      />
    </svg>
  )
}

// ─── Tooltips ─────────────────────────────────────────────────────────────────

function BarTooltip({ active, payload, label }: { active?: boolean; payload?: { value: number }[]; label?: string }) {
  if (!active || !payload?.length) return null
  return (
    <div className="rounded-xl border border-card-border bg-card px-3 py-2 shadow-card-md">
      <p className="text-xs text-on-canvas-mid capitalize">{label}</p>
      <p className="font-mono text-sm font-bold text-on-canvas">{payload[0].value}h</p>
    </div>
  )
}

function DonutTooltip({ active, payload }: { active?: boolean; payload?: { name: string; value: number }[] }) {
  if (!active || !payload?.length) return null
  return (
    <div className="rounded-xl border border-card-border bg-card px-3 py-2 shadow-card-md">
      <p className="text-xs text-on-canvas-mid">{payload[0].name}</p>
      <p className="font-mono text-sm font-bold text-on-canvas">{formatDuration(payload[0].value)}</p>
    </div>
  )
}

// ─── Component ────────────────────────────────────────────────────────────────

export default function Dashboard() {
  const {
    currentEntry,
    elapsedSeconds,
    pauseSeconds,
    clockIn,
    clockOut,
    startPause,
    endPause,
  } = useTimeTracking()

  const weeklyStats = useWeeklyStats()
  const { theme } = useTheme()
  const { toast } = useToast()
  const [loading, setLoading] = useState<string | null>(null)

  const chartGrid = theme === 'dark' ? '#252540' : '#EBEBF0'
  const chartTick = theme === 'dark' ? '#55557A' : '#9898C0'
  const chartCursor = theme === 'dark' ? 'rgba(255,255,255,0.04)' : 'rgba(0,0,0,0.04)'
  const [showClockOutConfirm, setShowClockOutConfirm] = useState(false)

  const isWorking = currentEntry?.status === 'active'
  const isPaused = currentEntry?.status === 'paused'
  const isIdle = !currentEntry
  const statusKey = isWorking ? 'working' : isPaused ? 'paused' : 'idle'
  const st = STATUS[statusKey]

  const { profile } = useAuth()
  const goalHours = profile?.daily_hours_goal ?? 8
  const todayDate = format(new Date(), 'yyyy-MM-dd')

  // Recent activity (last 14 days including today)
  const { data: recentEntries = [] } = useTimeEntries({
    startDate: format(subDays(new Date(), 14), 'yyyy-MM-dd'),
    endDate: todayDate,
  })

  // Today's goal progress
  const todayCompletedHours = recentEntries
    .filter((e) => e.date === todayDate && e.status === 'completed')
    .reduce((acc, e) => acc + calcWorkedHours(e), 0)
  const totalTodayHours = todayCompletedHours + ((isWorking || isPaused) ? elapsedSeconds / 3600 : 0)
  const goalPct = Math.min(totalTodayHours / goalHours, 1)

  const recentDays = useMemo(() => {
    const map = new Map<string, typeof recentEntries>()
    recentEntries
      .filter((e) => e.status === 'completed' && e.date !== todayDate)
      .forEach((e) => {
        if (!map.has(e.date)) map.set(e.date, [])
        map.get(e.date)!.push(e)
      })
    return Array.from(map.entries())
      .sort(([a], [b]) => b.localeCompare(a))
      .slice(0, 5)
      .map(([date, entries]) => {
        const totalHours = entries.reduce((acc, e) => acc + calcWorkedHours(e), 0)
        const totalPauses = entries.reduce((acc, e) => acc + (e.pauses?.length || 0), 0)
        const lastClockOut = entries
          .filter((e) => e.clock_out)
          .sort((a, b) => (b.clock_out || '').localeCompare(a.clock_out || ''))[0]
          ?.clock_out
        return { date, totalHours, totalPauses, lastClockOut }
      })
  }, [recentEntries])

  const handle = async (action: () => Promise<void>, key: string, msg: string) => {
    setLoading(key)
    try {
      await action()
      toast(msg, 'success')
    } catch (err: unknown) {
      toast(err instanceof Error ? err.message : 'Error', 'error')
    } finally {
      setLoading(null)
    }
  }

  const handleClockIn = () => handle(clockIn, 'clockIn', '¡Jornada iniciada!')
  const handleClockOut = () => {
    setShowClockOutConfirm(false)
    handle(clockOut, 'clockOut', '¡Jornada finalizada!')
  }
  const handlePause = (type: PauseType) =>
    handle(() => startPause(type), 'pause', 'Pausa registrada')
  const handleResume = () => handle(endPause, 'resume', '¡De vuelta al trabajo!')

  // Donut chart data
  const totalToday = elapsedSeconds + pauseSeconds
  const donutData =
    totalToday > 0
      ? [
          { name: 'Trabajado', value: elapsedSeconds },
          { name: 'Pausas', value: pauseSeconds },
        ]
      : [{ name: 'Sin datos', value: 1 }]

  // Bar chart: highlight today
  const todayDayIdx = new Date().getDay() === 0 ? 6 : new Date().getDay() - 1

  return (
    <div className="space-y-4">

      {/* ── Row 1: 4 stat cards ─────────────────────────────────── */}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">

        {/* Horas Trabajadas */}
        <div className="rounded-2xl border border-card-border bg-card p-5 shadow-card">
          <div className="flex items-start justify-between mb-4">
            <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-canvas">
              <Zap className="h-4 w-4 text-on-canvas-dim" />
            </div>
            <p className="text-xs text-on-canvas-mid font-medium text-right">Horas Trabajadas</p>
          </div>
          <p className="font-mono text-[1.9rem] font-bold text-on-canvas tabular-nums leading-none">
            {formatHours(weeklyStats.totalHours)}
          </p>
          <p className="text-xs text-on-canvas-dim mt-1.5">esta semana</p>
        </div>

        {/* Actividad */}
        <div className="rounded-2xl border border-card-border bg-card p-5 shadow-card">
          <div className="flex items-start justify-between mb-4">
            <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-canvas">
              <Activity className="h-4 w-4 text-on-canvas-dim" />
            </div>
            <p className="text-xs text-on-canvas-mid font-medium">Actividad</p>
          </div>
          <div className="flex items-end justify-between">
            <div>
              <p className="font-mono text-[1.9rem] font-bold text-on-canvas tabular-nums leading-none">
                {weeklyStats.daysWorked}
              </p>
              <p className="text-xs text-on-canvas-dim mt-1.5">días trabajados</p>
            </div>
            <ProgressRing value={weeklyStats.daysWorked} max={5} size={56} strokeWidth={5} />
          </div>
        </div>

        {/* Media Diaria */}
        <div className="rounded-2xl border border-card-border bg-card p-5 shadow-card">
          <div className="flex items-start justify-between mb-4">
            <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-canvas">
              <Clock className="h-4 w-4 text-on-canvas-dim" />
            </div>
            <p className="text-xs text-on-canvas-mid font-medium text-right">Media Diaria</p>
          </div>
          <p className="font-mono text-[1.9rem] font-bold text-on-canvas tabular-nums leading-none">
            {formatHours(weeklyStats.averageDaily)}
          </p>
          <p className="text-xs text-on-canvas-dim mt-1.5">por día</p>
        </div>

        {/* ── Control de Jornada ───────────────────────────────── */}
        <div className="rounded-2xl border border-card-border bg-card p-5 shadow-card flex flex-col">

          {/* Header */}
          <p className="text-[13px] font-semibold text-on-canvas-mid text-center mb-3">
            Control de Jornada
          </p>

          {/* Status pill */}
          <div className="flex justify-center mb-4">
            <div className={cn('inline-flex items-center gap-1.5 rounded-full px-3 py-1', st.pill)}>
              <div className={cn('h-1.5 w-1.5 rounded-full shrink-0', st.dot)} />
              <span className="text-xs font-medium">{st.label}</span>
            </div>
          </div>

          {/* Timer — large */}
          <p
            className={cn(
              'font-mono font-bold tabular-nums leading-none text-center mb-1',
              isIdle ? 'text-on-canvas-dim/50' : 'text-on-canvas'
            )}
            style={{ fontSize: '2.75rem', letterSpacing: '-0.04em' }}
          >
            {isIdle ? '00:00:00' : formatDuration(elapsedSeconds)}
          </p>

          {/* Pause sub-text */}
          {isPaused && (
            <p className="text-[11px] text-on-canvas-dim font-mono text-center mb-3 flex items-center justify-center gap-1">
              <Clock className="h-3 w-3" />
              Pausas: {formatDuration(pauseSeconds)}
            </p>
          )}

          {/* Goal progress bar */}
          <div className="mt-2 mb-1">
            <div className="flex justify-between text-[10px] text-on-canvas-dim mb-1">
              <span>{formatHours(totalTodayHours)} hoy</span>
              <span>objetivo {goalHours}h</span>
            </div>
            <div className="h-1.5 rounded-full bg-card-border overflow-hidden">
              <div
                className="h-full rounded-full bg-accent transition-all duration-500"
                style={{ width: `${goalPct * 100}%` }}
              />
            </div>
          </div>

          {/* ── Actions ── */}
          <div className="flex flex-col gap-2 mt-auto pt-3">

            {/* IDLE */}
            {isIdle && (
              <button
                onClick={handleClockIn}
                disabled={loading === 'clockIn'}
                className="flex items-center justify-center gap-2 w-full rounded-xl bg-accent py-3 text-sm font-bold text-bg-sidebar hover:bg-accent-dim active:scale-[0.98] transition-all disabled:opacity-50"
              >
                {loading === 'clockIn'
                  ? <Loader2 className="h-4 w-4 animate-spin" />
                  : <Play className="h-4 w-4" fill="currentColor" />}
                Iniciar Jornada
              </button>
            )}

            {/* WORKING */}
            {isWorking && (
              <>
                {/* 3 orange pause buttons */}
                <div className="grid grid-cols-3 gap-1.5">
                  {PAUSE_OPTIONS.map(({ type, label, icon }) => (
                    <button
                      key={type}
                      onClick={() => handlePause(type)}
                      disabled={!!loading}
                      className="flex flex-col items-center justify-center gap-1.5 rounded-xl bg-warning py-3 text-white hover:bg-warning/90 active:scale-[0.97] transition-all disabled:opacity-50"
                    >
                      {loading === 'pause'
                        ? <Loader2 className="h-4 w-4 animate-spin" />
                        : icon}
                      <span className="text-[10px] font-bold leading-none">{label}</span>
                    </button>
                  ))}
                </div>
                {/* Red finalize button */}
                <button
                  onClick={() => setShowClockOutConfirm(true)}
                  disabled={!!loading}
                  className="flex items-center justify-center gap-2 w-full rounded-xl bg-danger py-3 text-sm font-bold text-white hover:bg-danger/90 active:scale-[0.98] transition-all disabled:opacity-50"
                >
                  <Square className="h-4 w-4" fill="currentColor" />
                  Finalizar Jornada
                </button>
              </>
            )}

            {/* PAUSED */}
            {isPaused && (
              <>
                {/* Green resume button */}
                <button
                  onClick={handleResume}
                  disabled={loading === 'resume'}
                  className="flex items-center justify-center gap-2 w-full rounded-xl bg-status-work py-3 text-sm font-bold text-white hover:bg-status-work/90 active:scale-[0.98] transition-all disabled:opacity-50"
                >
                  {loading === 'resume'
                    ? <Loader2 className="h-4 w-4 animate-spin" />
                    : <Play className="h-4 w-4" fill="currentColor" />}
                  Reanudar Trabajo
                </button>
                {/* Red finalize button */}
                <button
                  onClick={() => setShowClockOutConfirm(true)}
                  disabled={!!loading}
                  className="flex items-center justify-center gap-2 w-full rounded-xl bg-danger py-3 text-sm font-bold text-white hover:bg-danger/90 active:scale-[0.98] transition-all disabled:opacity-50"
                >
                  <Square className="h-4 w-4" fill="currentColor" />
                  Finalizar Jornada
                </button>
              </>
            )}
          </div>
        </div>
      </div>

      {/* ── Row 2: Charts (grid-cols-4 → 3+1) ─────────────────── */}
      <div className="grid grid-cols-1 gap-4 lg:grid-cols-4">

        {/* Horas Semanales — col-span-3 */}
        <div className="col-span-1 lg:col-span-3 rounded-2xl border border-card-border bg-card p-5 shadow-card">
          <h3 className="font-syne text-sm font-bold text-on-canvas mb-5">Horas Semanales</h3>
          <ResponsiveContainer width="100%" height={185}>
            <BarChart data={weeklyStats.dailyData} barSize={28}>
              <CartesianGrid strokeDasharray="3 3" stroke={chartGrid} vertical={false} />
              <XAxis
                dataKey="day"
                axisLine={false}
                tickLine={false}
                tick={{ fill: chartTick, fontSize: 11, fontFamily: 'DM Sans' }}
              />
              <YAxis
                axisLine={false}
                tickLine={false}
                tick={{ fill: chartTick, fontSize: 10, fontFamily: 'JetBrains Mono' }}
                width={24}
              />
              <Tooltip content={<BarTooltip />} cursor={{ fill: chartCursor }} />
              <Bar dataKey="hours" radius={[6, 6, 0, 0]}>
                {weeklyStats.dailyData.map((_, i) => (
                  <Cell
                    key={i}
                    fill={i === todayDayIdx ? '#BBFF33' : '#7C3AED'}
                    fillOpacity={0.9}
                  />
                ))}
              </Bar>
            </BarChart>
          </ResponsiveContainer>
          <div className="flex items-center justify-between mt-3 pt-3 border-t border-card-border">
            <p className="text-xs text-on-canvas-mid">
              Total: <span className="font-mono font-bold text-on-canvas">{weeklyStats.totalHours}h</span>
            </p>
            <p className="text-xs text-on-canvas-mid">
              Media: <span className="font-mono font-bold text-on-canvas">{weeklyStats.averageDaily}h/día</span>
            </p>
          </div>
        </div>

        {/* Distribución Hoy — col-span-1 */}
        <div className="rounded-2xl border border-card-border bg-card p-5 shadow-card">
          <h3 className="font-syne text-sm font-bold text-on-canvas mb-4">Distribución Hoy</h3>

          {totalToday > 0 ? (
            <>
              <ResponsiveContainer width="100%" height={160}>
                <PieChart>
                  <Pie
                    data={donutData}
                    cx="50%" cy="50%"
                    innerRadius={50} outerRadius={70}
                    paddingAngle={donutData.length > 1 ? 3 : 0}
                    dataKey="value"
                    startAngle={90} endAngle={-270}
                  >
                    <Cell fill="#BBFF33" />
                    <Cell fill="#7C3AED" />
                  </Pie>
                  <Tooltip content={<DonutTooltip />} />
                </PieChart>
              </ResponsiveContainer>

              {/* Legend */}
              <div className="space-y-1.5 mt-2">
                <div className="flex items-center gap-2">
                  <div className="h-2 w-2 rounded-full bg-accent shrink-0" />
                  <span className="text-xs text-on-canvas-dim">
                    {formatHours(elapsedSeconds / 3600)} trabajo
                  </span>
                </div>
                {pauseSeconds > 0 && (
                  <div className="flex items-center gap-2">
                    <div className="h-2 w-2 rounded-full bg-violet shrink-0" />
                    <span className="text-xs text-on-canvas-dim">
                      {formatHours(pauseSeconds / 3600)} pausas
                    </span>
                  </div>
                )}
              </div>
            </>
          ) : (
            <div className="flex flex-col items-center justify-center h-[200px] text-center">
              <div className="h-20 w-20 rounded-full border-[6px] border-card-border flex items-center justify-center mb-3">
                <Clock className="h-7 w-7 text-on-canvas-dim" />
              </div>
              <p className="text-sm font-medium text-on-canvas-mid">Sin datos hoy</p>
              <p className="text-xs text-on-canvas-dim mt-1">Inicia tu jornada para ver la distribución</p>
            </div>
          )}
        </div>
      </div>

      {/* ── Row 3: Actividad Reciente ───────────────────────────── */}
      <div className="rounded-2xl border border-card-border bg-card shadow-card overflow-hidden">
        <div className="flex items-center gap-2.5 px-5 py-4 border-b border-card-border">
          <RefreshCw className="h-4 w-4 text-on-canvas-dim" />
          <h3 className="font-syne text-sm font-bold text-on-canvas">Actividad Reciente</h3>
        </div>
        {recentDays.length > 0 ? (
          <div className="divide-y divide-card-border">
            {recentDays.map(({ date, totalHours, totalPauses, lastClockOut }) => (
              <div key={date} className="flex items-center justify-between px-5 py-3.5 hover:bg-canvas/50 transition-colors">
                <div>
                  <p className="text-sm font-medium text-on-canvas capitalize">
                    {format(new Date(date + 'T12:00:00'), "EEEE, d MMM", { locale: es })}
                  </p>
                  {totalPauses > 0 && (
                    <p className="text-xs text-on-canvas-dim mt-0.5">
                      {totalPauses} pausa{totalPauses !== 1 ? 's' : ''}
                    </p>
                  )}
                </div>
                <div className="text-right">
                  <p className="font-mono text-sm font-bold text-on-canvas">
                    {formatHours(totalHours)}
                  </p>
                  {lastClockOut && (
                    <p className="text-xs text-on-canvas-dim font-mono mt-0.5">
                      {formatTime(lastClockOut)}
                    </p>
                  )}
                </div>
              </div>
            ))}
          </div>
        ) : (
          <div className="flex flex-col items-center justify-center py-10 text-center">
            <RefreshCw className="h-8 w-8 text-on-canvas-dim/30 mb-3" />
            <p className="text-sm font-medium text-on-canvas-mid">Sin actividad reciente</p>
            <p className="text-xs text-on-canvas-dim mt-1">
              Aquí aparecerán tus jornadas completadas
            </p>
          </div>
        )}
      </div>

      {/* Clock-out confirm */}
      <ConfirmModal
        open={showClockOutConfirm}
        onClose={() => setShowClockOutConfirm(false)}
        onConfirm={handleClockOut}
        title="Finalizar jornada"
        description={`Llevas ${formatDuration(elapsedSeconds)} trabajando${pauseSeconds > 0 ? ` y ${formatDuration(pauseSeconds)} en pausas` : ''}. ¿Confirmas?`}
        confirmLabel="Finalizar"
        isLoading={loading === 'clockOut'}
      />
    </div>
  )
}
