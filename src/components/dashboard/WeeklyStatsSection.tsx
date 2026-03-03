import { Clock, Calendar, TrendingUp, Zap, Loader2 } from 'lucide-react'
import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
} from 'recharts'
import { cn, formatHours } from '@/lib/utils'
import { Card } from '@/components/ui/Card'

// ─── Chart tooltip ────────────────────────────────────────────────────────────

function ChartTooltip({
  active,
  payload,
  label,
}: {
  active?: boolean
  payload?: { value: number }[]
  label?: string
}) {
  if (!active || !payload?.length) return null
  return (
    <div className="rounded-xl border border-line bg-bg-elevated px-3 py-2 shadow-modal">
      <p className="text-xs text-ink-dim capitalize">{label}</p>
      <p className="font-mono font-semibold text-ink-bright">{payload[0].value}h</p>
    </div>
  )
}

// ─── Props ────────────────────────────────────────────────────────────────────

interface DailyPoint {
  day: string
  hours: number
}

interface WeeklyStatsSectionProps {
  totalHours: number
  averageDaily: number
  daysWorked: number
  dailyData: DailyPoint[]
  isLoading?: boolean
}

// ─── Component ────────────────────────────────────────────────────────────────

export function WeeklyStatsSection({
  totalHours,
  averageDaily,
  daysWorked,
  dailyData,
  isLoading = false,
}: WeeklyStatsSectionProps) {
  const weeklyGoalPct = Math.min(Math.round((totalHours / 40) * 100), 100)

  if (isLoading) {
    return (
      <div className="grid grid-cols-1 gap-4 lg:grid-cols-3">
        <div className="col-span-1 lg:col-span-2 rounded-2xl bg-bg-surface border border-line p-5 flex items-center justify-center h-52">
          <Loader2 className="h-5 w-5 animate-spin text-ink-dim" />
        </div>
        <Card className="animate-pulse min-h-[208px]" />
      </div>
    )
  }

  return (
    <div className="grid grid-cols-1 gap-4 lg:grid-cols-3">

      {/* Chart — dark card */}
      <div className="col-span-1 lg:col-span-2 rounded-2xl bg-bg-surface border border-line p-5 shadow-card">
        {/* Header */}
        <div className="flex items-start justify-between mb-5">
          <div>
            <p className="text-[10px] text-ink-dim uppercase tracking-widest mb-1">
              Esta semana
            </p>
            <div className="flex items-baseline gap-2">
              <span className="font-mono text-[2.1rem] font-bold text-ink-bright tabular-nums leading-none">
                {totalHours}
              </span>
              <span className="text-sm text-ink-dim">horas</span>
            </div>
          </div>
          <div className="text-right">
            <p className="text-[10px] text-ink-dim uppercase tracking-widest mb-1">Media</p>
            <p className="font-mono text-sm font-bold text-ink-bright tabular-nums">
              {averageDaily}h/día
            </p>
          </div>
        </div>

        {/* Chart or empty state */}
        {dailyData.every((d) => d.hours === 0) ? (
          <div className="flex flex-col items-center justify-center h-40 text-center">
            <TrendingUp className="h-8 w-8 text-ink-faint mb-2" />
            <p className="text-sm text-ink-dim">Sin registros esta semana</p>
            <p className="text-xs text-ink-faint mt-1">Inicia tu jornada para ver tus datos aquí</p>
          </div>
        ) : (
          <ResponsiveContainer width="100%" height={160}>
            <BarChart data={dailyData} barSize={26}>
              <CartesianGrid strokeDasharray="3 3" stroke="#1F1F38" vertical={false} />
              <XAxis
                dataKey="day"
                axisLine={false}
                tickLine={false}
                tick={{ fill: '#55557A', fontSize: 11, fontFamily: 'DM Sans' }}
              />
              <YAxis
                axisLine={false}
                tickLine={false}
                tick={{ fill: '#55557A', fontSize: 10, fontFamily: 'JetBrains Mono' }}
                width={24}
              />
              <Tooltip
                content={<ChartTooltip />}
                cursor={{ fill: 'rgba(255,255,255,0.03)' }}
              />
              <Bar dataKey="hours" fill="#BBFF33" radius={[6, 6, 0, 0]} fillOpacity={0.9} />
            </BarChart>
          </ResponsiveContainer>
        )}
      </div>

      {/* Stats — light card */}
      <Card className="flex flex-col">
        <div className="flex items-center gap-2 mb-5">
          <div className="flex h-7 w-7 items-center justify-center rounded-lg bg-accent/15">
            <TrendingUp className="h-3.5 w-3.5 text-accent-dim" />
          </div>
          <span className="text-sm font-semibold font-syne text-on-canvas">Semana</span>
        </div>

        <div className="space-y-3 flex-1">
          {[
            {
              label: 'Total',
              value: formatHours(totalHours),
              icon: <Zap className="h-3.5 w-3.5" />,
            },
            {
              label: 'Media diaria',
              value: formatHours(averageDaily),
              icon: <Clock className="h-3.5 w-3.5" />,
            },
            {
              label: 'Días activos',
              value: `${daysWorked} / 5`,
              icon: <Calendar className="h-3.5 w-3.5" />,
            },
          ].map(({ label, value, icon }) => (
            <div key={label} className="flex items-center justify-between">
              <div className={cn('flex items-center gap-2 text-on-canvas-mid')}>
                {icon}
                <span className="text-xs">{label}</span>
              </div>
              <span className="font-mono text-sm font-bold text-on-canvas tabular-nums">
                {value}
              </span>
            </div>
          ))}
        </div>

        {/* Weekly progress bar */}
        <div className="pt-4 mt-4 border-t border-card-border">
          <div className="flex justify-between text-xs text-on-canvas-dim mb-1.5">
            <span>Objetivo semanal</span>
            <span className="font-mono font-semibold text-on-canvas">{weeklyGoalPct}%</span>
          </div>
          <div className="h-1.5 rounded-full bg-canvas overflow-hidden">
            <div
              className="h-full rounded-full bg-accent transition-all duration-700"
              style={{ width: `${weeklyGoalPct}%` }}
            />
          </div>
          <p className="mt-1.5 text-[11px] text-on-canvas-dim text-right">de 40h</p>
        </div>
      </Card>
    </div>
  )
}
