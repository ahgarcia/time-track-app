import { useState } from 'react'
import {
  format,
  startOfMonth,
  endOfMonth,
  startOfWeek,
  endOfWeek,
} from 'date-fns'
import { es } from 'date-fns/locale'
import {
  BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip,
  ResponsiveContainer, LineChart, Line,
} from 'recharts'
import { Download, TrendingUp, Clock, Calendar, Zap, Loader2 } from 'lucide-react'
import { useTimeEntries } from '@/hooks/useTimeEntries'
import { calcWorkedHours, calcPauseMinutes } from '@/lib/calculations'
import { formatHours, formatTime, exportToCSV, cn } from '@/lib/utils'
import { useToast } from '@/contexts/ToastContext'
import { useTheme } from '@/contexts/ThemeContext'

type Period = 'week' | 'month'

function getRange(period: Period) {
  const today = new Date()
  if (period === 'week') {
    return {
      startDate: format(startOfWeek(today, { weekStartsOn: 1 }), 'yyyy-MM-dd'),
      endDate: format(endOfWeek(today, { weekStartsOn: 1 }), 'yyyy-MM-dd'),
    }
  }
  return {
    startDate: format(startOfMonth(today), 'yyyy-MM-dd'),
    endDate: format(endOfMonth(today), 'yyyy-MM-dd'),
  }
}

function DarkTooltip({
  active,
  payload,
  label,
}: {
  active?: boolean
  payload?: { value: number }[]
  label?: string
}) {
  if (active && payload?.length) {
    return (
      <div className="rounded-xl border border-line bg-bg-elevated px-3 py-2 shadow-modal">
        <p className="text-xs text-ink-dim">{label}</p>
        <p className="font-mono text-sm font-semibold text-ink-bright">{payload[0].value}h</p>
      </div>
    )
  }
  return null
}

export default function Reports() {
  const { toast } = useToast()
  const { theme } = useTheme()
  const [period, setPeriod] = useState<Period>('month')

  const chartGrid = theme === 'dark' ? '#252540' : '#EBEBF0'
  const chartTick = theme === 'dark' ? '#55557A' : '#9898C0'
  const chartCursor = theme === 'dark' ? 'rgba(255,255,255,0.04)' : 'rgba(0,0,0,0.04)'

  const range = getRange(period)
  const { data: entries = [], isLoading } = useTimeEntries({
    startDate: range.startDate,
    endDate: range.endDate,
  })

  const completed = entries.filter((e) => e.clock_out)

  const dailyMap = new Map<string, number>()
  completed.forEach((e) => {
    const prev = dailyMap.get(e.date) || 0
    dailyMap.set(e.date, prev + calcWorkedHours(e))
  })
  const chartData = Array.from(dailyMap.entries())
    .sort(([a], [b]) => a.localeCompare(b))
    .map(([date, hours]) => ({
      date: format(new Date(date + 'T12:00:00'), period === 'week' ? 'EEE' : 'd MMM', { locale: es }),
      hours: Math.round(hours * 10) / 10,
    }))

  const totalHours = Math.round(completed.reduce((a, e) => a + calcWorkedHours(e), 0) * 10) / 10
  const daysWorked = new Set(completed.map((e) => e.date)).size
  const avgDaily = daysWorked > 0 ? Math.round((totalHours / daysWorked) * 10) / 10 : 0
  const totalPauseMin = completed.reduce((a, e) => a + calcPauseMinutes(e.pauses || []), 0)

  const handleExport = () => {
    if (entries.length === 0) { toast('No hay datos para exportar', 'warning'); return }
    const rows = entries.map((e) => ({
      Fecha: e.date,
      'Hora Entrada': e.clock_in ? formatTime(e.clock_in) : '',
      'Hora Salida': e.clock_out ? formatTime(e.clock_out) : '',
      'Pausas (min)': calcPauseMinutes(e.pauses || []),
      'Total Horas': e.total_hours ?? '',
      Estado: e.status,
    }))
    exportToCSV(rows, `timetrack-reporte-${range.startDate}-${range.endDate}`)
    toast('Reporte exportado correctamente', 'success')
  }

  const statCards = [
    {
      label: 'Total Horas',
      value: formatHours(totalHours),
      sub: period === 'week' ? 'esta semana' : 'este mes',
      icon: Clock,
      accent: true,
    },
    {
      label: 'Días Trabajados',
      value: String(daysWorked),
      sub: 'días con jornada',
      icon: Calendar,
      accent: false,
    },
    {
      label: 'Media Diaria',
      value: formatHours(avgDaily),
      sub: 'horas por día',
      icon: TrendingUp,
      accent: false,
    },
    {
      label: 'Total Pausas',
      value: `${Math.round((totalPauseMin / 60) * 10) / 10}h`,
      sub: `${totalPauseMin}min en pausas`,
      icon: Zap,
      accent: false,
    },
  ]

  return (
    <div className="space-y-5 max-w-5xl">

      {/* Header row */}
      <div className="flex items-center justify-between flex-wrap gap-4">
        {/* Period toggle */}
        <div className="flex rounded-xl border border-card-border bg-card p-1 gap-0.5">
          {(['week', 'month'] as Period[]).map((p) => (
            <button
              key={p}
              onClick={() => setPeriod(p)}
              className={cn(
                'rounded-lg px-4 py-1.5 text-sm font-medium transition-all',
                period === p
                  ? 'bg-accent text-bg-sidebar font-semibold'
                  : 'text-on-canvas-mid hover:text-on-canvas'
              )}
            >
              {p === 'week' ? 'Semana' : 'Mes'}
            </button>
          ))}
        </div>

        {/* Export button */}
        <button
          onClick={handleExport}
          disabled={isLoading || entries.length === 0}
          className={cn(
            'flex items-center gap-2 rounded-xl px-4 py-2 text-sm font-semibold',
            'border border-card-border bg-card text-on-canvas-mid hover:text-on-canvas hover:border-on-canvas/20',
            'transition-all disabled:opacity-40 disabled:cursor-not-allowed'
          )}
        >
          <Download className="h-3.5 w-3.5" />
          Exportar CSV
        </button>
      </div>

      {isLoading ? (
        <div className="flex items-center justify-center py-16">
          <Loader2 className="h-6 w-6 animate-spin text-accent" />
        </div>
      ) : (
        <>
          {/* Stat cards */}
          <div className="grid grid-cols-2 gap-4 lg:grid-cols-4">
            {statCards.map(({ label, value, sub, icon: Icon, accent }) => (
              <div key={label} className="rounded-2xl border border-card-border bg-card p-5 shadow-card">
                <div className="flex items-center justify-between mb-3">
                  <span className="text-xs font-medium text-on-canvas-dim">{label}</span>
                  <div
                    className={cn(
                      'flex h-8 w-8 items-center justify-center rounded-xl',
                      accent ? 'bg-accent/15' : 'bg-canvas'
                    )}
                  >
                    <Icon
                      className={cn(
                        'h-4 w-4',
                        accent ? 'text-accent-dim' : 'text-on-canvas-mid'
                      )}
                    />
                  </div>
                </div>
                <p className="font-mono text-2xl font-bold text-on-canvas tabular-nums">{value}</p>
                <p className="text-xs text-on-canvas-dim mt-0.5">{sub}</p>
              </div>
            ))}
          </div>

          {/* Charts */}
          {chartData.length > 0 ? (
            <div className="grid grid-cols-1 gap-4 lg:grid-cols-2">
              {/* Bar chart */}
              <div className="rounded-2xl border border-line bg-bg-surface p-5 shadow-card">
                <h3 className="font-syne text-sm font-bold text-ink-bright mb-5">Horas Diarias</h3>
                <ResponsiveContainer width="100%" height={200}>
                  <BarChart data={chartData} barSize={20}>
                    <CartesianGrid strokeDasharray="3 3" stroke={chartGrid} vertical={false} />
                    <XAxis
                      dataKey="date"
                      axisLine={false}
                      tickLine={false}
                      tick={{ fill: chartTick, fontSize: 10 }}
                    />
                    <YAxis
                      axisLine={false}
                      tickLine={false}
                      tick={{ fill: chartTick, fontSize: 10 }}
                      width={24}
                    />
                    <Tooltip content={<DarkTooltip />} cursor={{ fill: chartCursor }} />
                    <Bar dataKey="hours" fill="#BBFF33" radius={[5, 5, 0, 0]} fillOpacity={0.9} />
                  </BarChart>
                </ResponsiveContainer>
              </div>

              {/* Line chart */}
              <div className="rounded-2xl border border-line bg-bg-surface p-5 shadow-card">
                <h3 className="font-syne text-sm font-bold text-ink-bright mb-5">Tendencia Mensual</h3>
                <ResponsiveContainer width="100%" height={200}>
                  <LineChart
                    data={chartData.map((d, i) => ({
                      ...d,
                      acumulado: Math.round(
                        chartData.slice(0, i + 1).reduce((a, b) => a + b.hours, 0) * 10
                      ) / 10,
                    }))}
                  >
                    <CartesianGrid strokeDasharray="3 3" stroke={chartGrid} vertical={false} />
                    <XAxis
                      dataKey="date"
                      axisLine={false}
                      tickLine={false}
                      tick={{ fill: chartTick, fontSize: 10 }}
                    />
                    <YAxis
                      axisLine={false}
                      tickLine={false}
                      tick={{ fill: chartTick, fontSize: 10 }}
                      width={28}
                    />
                    <Tooltip
                      content={<DarkTooltip />}
                      cursor={{ stroke: '#BBFF33', strokeWidth: 1, strokeDasharray: '4 4' }}
                    />
                    <Line
                      type="monotone"
                      dataKey="acumulado"
                      stroke="#BBFF33"
                      strokeWidth={2}
                      dot={false}
                      activeDot={{ r: 4, fill: '#BBFF33' }}
                    />
                  </LineChart>
                </ResponsiveContainer>
              </div>
            </div>
          ) : (
            <div className="flex flex-col items-center justify-center rounded-2xl border border-dashed border-card-border bg-card py-16 text-center shadow-card">
              <TrendingUp className="h-10 w-10 text-on-canvas-dim mb-3" />
              <p className="font-syne font-semibold text-on-canvas-mid">Sin datos</p>
              <p className="text-sm text-on-canvas-dim mt-1">
                No hay registros completados para este período
              </p>
            </div>
          )}

          {/* Detail table */}
          {entries.length > 0 && (
            <div className="rounded-2xl border border-card-border bg-card overflow-hidden shadow-card">
              <div className="px-5 py-4 border-b border-card-border">
                <h3 className="font-syne text-sm font-bold text-on-canvas">Detalle de registros</h3>
              </div>
              <div className="overflow-x-auto">
                <table className="w-full text-sm">
                  <thead>
                    <tr className="border-b border-card-border bg-canvas/50">
                      {['Fecha', 'Entrada', 'Salida', 'Pausas', 'Total'].map((h) => (
                        <th
                          key={h}
                          className="px-4 py-3 text-left text-xs font-semibold text-on-canvas-mid"
                        >
                          {h}
                        </th>
                      ))}
                    </tr>
                  </thead>
                  <tbody>
                    {entries.map((e) => (
                      <tr
                        key={e.id}
                        className="border-b border-card-border/50 hover:bg-canvas/40 transition-colors"
                      >
                        <td className="px-4 py-3 text-xs text-on-canvas-mid">
                          {format(new Date(e.date + 'T12:00:00'), 'd MMM yyyy', { locale: es })}
                        </td>
                        <td className="px-4 py-3 font-mono text-xs text-on-canvas">
                          {formatTime(e.clock_in)}
                        </td>
                        <td className="px-4 py-3 font-mono text-xs text-on-canvas-mid">
                          {e.clock_out ? formatTime(e.clock_out) : '—'}
                        </td>
                        <td className="px-4 py-3 font-mono text-xs text-status-pause">
                          {calcPauseMinutes(e.pauses || [])}min
                        </td>
                        <td className="px-4 py-3 font-mono text-xs font-bold text-accent-dim">
                          {e.total_hours ? formatHours(e.total_hours) : '—'}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          )}
        </>
      )}
    </div>
  )
}
