import { useState, useMemo } from 'react'
import {
  format,
  startOfMonth,
  endOfMonth,
  startOfWeek,
  endOfWeek,
  eachDayOfInterval,
  isSameMonth,
  isToday,
  addMonths,
  subMonths,
} from 'date-fns'
import { es } from 'date-fns/locale'
import {
  ChevronLeft,
  ChevronRight,
  Clock,
  Calendar,
  Edit2,
  Trash2,
  Loader2,
  Coffee,
  Utensils,
  MoreHorizontal,
  ChevronDown,
  ChevronUp,
  Plus,
} from 'lucide-react'
import { useTimeEntries, useDeleteEntry, useUpdateEntry, useCreateEntry } from '@/hooks/useTimeEntries'
import { useToast } from '@/contexts/ToastContext'
import { ConfirmModal, Modal } from '@/components/ui/Modal'
import { calcWorkedHours, calcPauseMinutes } from '@/lib/calculations'
import { formatTime, formatHours, cn } from '@/lib/utils'
import type { TimeEntry } from '@/types'

const PAUSE_ICONS = {
  meal: <Utensils className="h-3 w-3" />,
  break: <Coffee className="h-3 w-3" />,
  other: <MoreHorizontal className="h-3 w-3" />,
}
const PAUSE_LABELS = { meal: 'Comida', break: 'Descanso', other: 'Otra' }
const DAY_HEADERS = ['Lun', 'Mar', 'Mié', 'Jue', 'Vie', 'Sáb', 'Dom']

function formatWorked(hours: number): string {
  if (hours <= 0) return ''
  const h = Math.floor(hours)
  const m = Math.round((hours - h) * 60)
  if (h === 0) return `${m}m`
  if (m === 0) return `${h}h`
  return `${h}h ${m}m`
}

function EntryCard({
  entry,
  onDelete,
  onEdit,
}: {
  entry: TimeEntry
  onDelete: (id: string) => void
  onEdit: (entry: TimeEntry) => void
}) {
  const [expanded, setExpanded] = useState(false)
  const pauses = entry.pauses || []
  const workedHours = calcWorkedHours(entry)
  const pauseMin = calcPauseMinutes(pauses)

  return (
    <div className="rounded-xl border border-card-border bg-card shadow-card overflow-visible">
      <div className="flex items-center gap-3 px-3.5 py-3">
        <div
          className={cn(
            'h-2 w-2 shrink-0 rounded-full',
            entry.status === 'completed'
              ? 'bg-status-work'
              : entry.status === 'paused'
              ? 'bg-status-pause animate-pulse-slow'
              : 'bg-accent animate-status-ring'
          )}
        />
        <div className="flex-1 min-w-0">
          <div className="flex items-center gap-1.5 flex-wrap">
            <span className="font-mono text-xs font-semibold text-on-canvas tabular-nums">
              {formatTime(entry.clock_in)}
            </span>
            <span className="text-on-canvas-dim text-xs">→</span>
            <span className="font-mono text-xs text-on-canvas-mid tabular-nums">
              {entry.clock_out ? formatTime(entry.clock_out) : '—'}
            </span>
            {entry.status === 'active' && (
              <span className="rounded-md border border-accent/30 bg-accent/10 px-1.5 py-0.5 text-[10px] font-mono font-semibold text-accent-dim uppercase">
                Activa
              </span>
            )}
            {entry.status === 'paused' && (
              <span className="rounded-md border border-status-pause/30 bg-status-pause/10 px-1.5 py-0.5 text-[10px] font-mono font-semibold text-status-pause uppercase">
                Pausada
              </span>
            )}
            {entry.edited_manually && (
              <span className="text-[10px] text-on-canvas-dim border border-card-border rounded px-1.5 py-0.5 bg-canvas">
                editado
              </span>
            )}
          </div>
          <div className="flex items-center gap-2 mt-0.5">
            <span className="text-[11px] text-on-canvas-mid">
              {workedHours > 0 ? formatHours(workedHours) + ' trabajado' : 'Sin finalizar'}
            </span>
            {pauseMin > 0 && (
              <span className="text-[11px] text-status-pause">{pauseMin}min pausa</span>
            )}
          </div>
          {entry.notes && (
            <p className="text-[11px] text-on-canvas-dim mt-0.5 line-clamp-2">{entry.notes}</p>
          )}
        </div>
        <div className="flex items-center gap-0.5">
          {pauses.length > 0 && (
            <button
              onClick={() => setExpanded(!expanded)}
              className="flex items-center gap-1 rounded-lg px-2 py-1.5 text-[10px] text-on-canvas-dim hover:bg-canvas hover:text-on-canvas transition-colors"
            >
              {pauses.length}p
              {expanded ? <ChevronUp className="h-3 w-3" /> : <ChevronDown className="h-3 w-3" />}
            </button>
          )}
          {entry.status === 'completed' && (
            <button
              onClick={() => onEdit(entry)}
              className="rounded-lg p-1.5 text-on-canvas-dim hover:bg-canvas hover:text-on-canvas transition-colors"
            >
              <Edit2 className="h-3 w-3" />
            </button>
          )}
          {entry.status === 'completed' && (
            <button
              onClick={() => onDelete(entry.id)}
              className="rounded-lg p-1.5 text-on-canvas-dim hover:bg-danger/10 hover:text-danger transition-colors"
            >
              <Trash2 className="h-3 w-3" />
            </button>
          )}
        </div>
      </div>

      {expanded && pauses.length > 0 && (
        <div className="border-t border-card-border px-3.5 py-2.5 space-y-1 bg-canvas/60">
          {pauses.map((p) => (
            <div key={p.id} className="flex items-center gap-2">
              <div className="flex items-center gap-1 text-status-pause">
                {PAUSE_ICONS[p.type]}
                <span className="text-[10px] font-medium">{PAUSE_LABELS[p.type]}</span>
              </div>
              <span className="text-[10px] text-on-canvas-mid font-mono">
                {formatTime(p.start_time)} → {p.end_time ? formatTime(p.end_time) : '—'}
              </span>
              {p.duration && (
                <span className="ml-auto text-[10px] font-mono font-semibold text-on-canvas-dim">
                  {p.duration}min
                </span>
              )}
            </div>
          ))}
        </div>
      )}
    </div>
  )
}

function EditModal({ entry, onClose }: { entry: TimeEntry | null; onClose: () => void }) {
  const updateEntry = useUpdateEntry()
  const { toast } = useToast()
  const [clockIn, setClockIn] = useState(
    entry ? format(new Date(entry.clock_in), "yyyy-MM-dd'T'HH:mm") : ''
  )
  const [clockOut, setClockOut] = useState(
    entry?.clock_out ? format(new Date(entry.clock_out), "yyyy-MM-dd'T'HH:mm") : ''
  )
  const [notes, setNotes] = useState(entry?.notes || '')

  const handleSave = async () => {
    if (!entry) return
    if (!clockIn || !clockOut) { toast('Completa ambas horas', 'warning'); return }
    if (new Date(clockOut) <= new Date(clockIn)) {
      toast('La hora de salida debe ser posterior a la entrada', 'error'); return
    }
    try {
      await updateEntry.mutateAsync({
        id: entry.id,
        data: {
          clock_in: new Date(clockIn).toISOString(),
          clock_out: new Date(clockOut).toISOString(),
          notes: notes || null,
        },
      })
      toast('Registro actualizado', 'success')
      onClose()
    } catch {
      toast('Error al actualizar', 'error')
    }
  }

  return (
    <Modal open={Boolean(entry)} onClose={onClose} title="Editar registro">
      <div className="space-y-4">
        {[
          { label: 'Hora de entrada', value: clockIn, onChange: setClockIn },
          { label: 'Hora de salida', value: clockOut, onChange: setClockOut },
        ].map(({ label, value, onChange }) => (
          <div key={label} className="space-y-1.5">
            <label className="text-xs font-medium text-ink-mid">{label}</label>
            <input
              type="datetime-local"
              value={value}
              onChange={(e) => onChange(e.target.value)}
              className="w-full rounded-xl border border-line bg-bg-elevated px-4 py-2.5 text-sm text-ink-bright outline-none focus:border-accent/60"
            />
          </div>
        ))}
        <div className="space-y-1.5">
          <label className="text-xs font-medium text-ink-mid">Notas (opcional)</label>
          <textarea
            value={notes}
            onChange={(e) => setNotes(e.target.value)}
            rows={3}
            placeholder="Añade notas sobre esta jornada..."
            className="w-full rounded-xl border border-line bg-bg-elevated px-4 py-2.5 text-sm text-ink-bright outline-none focus:border-accent/60 resize-none"
          />
        </div>
        <div className="flex gap-3 justify-end pt-2">
          <button
            onClick={onClose}
            className="rounded-xl border border-line px-4 py-2 text-sm text-ink-mid hover:bg-bg-elevated transition-colors"
          >
            Cancelar
          </button>
          <button
            onClick={handleSave}
            disabled={updateEntry.isPending}
            className="flex items-center gap-2 rounded-xl bg-accent px-4 py-2 text-sm font-semibold text-bg-base hover:bg-accent-dim disabled:opacity-50 transition-all"
          >
            {updateEntry.isPending && <Loader2 className="h-3.5 w-3.5 animate-spin" />}
            Guardar
          </button>
        </div>
      </div>
    </Modal>
  )
}

function AddEntryModal({
  defaultDate,
  onClose,
}: {
  defaultDate: string | null
  onClose: () => void
}) {
  const createEntry = useCreateEntry()
  const { toast } = useToast()
  const initDate = defaultDate || format(new Date(), 'yyyy-MM-dd')
  const [date, setDate] = useState(initDate)
  const [clockIn, setClockIn] = useState(`${initDate}T09:00`)
  const [clockOut, setClockOut] = useState(`${initDate}T17:00`)
  const [notes, setNotes] = useState('')

  const handleSave = async () => {
    if (!date || !clockIn || !clockOut) { toast('Completa todos los campos', 'warning'); return }
    if (new Date(clockOut) <= new Date(clockIn)) {
      toast('La hora de salida debe ser posterior a la entrada', 'error'); return
    }
    try {
      await createEntry.mutateAsync({ date, clock_in: clockIn, clock_out: clockOut, notes: notes || null })
      toast('Registro creado', 'success')
      onClose()
    } catch {
      toast('Error al crear el registro', 'error')
    }
  }

  return (
    <Modal open={true} onClose={onClose} title="Nueva entrada">
      <div className="space-y-4">
        <div className="space-y-1.5">
          <label className="text-xs font-medium text-ink-mid">Fecha</label>
          <input
            type="date"
            value={date}
            onChange={(e) => setDate(e.target.value)}
            className="w-full rounded-xl border border-line bg-bg-elevated px-4 py-2.5 text-sm text-ink-bright outline-none focus:border-accent/60"
          />
        </div>
        {[
          { label: 'Hora de entrada', value: clockIn, onChange: setClockIn },
          { label: 'Hora de salida', value: clockOut, onChange: setClockOut },
        ].map(({ label, value, onChange }) => (
          <div key={label} className="space-y-1.5">
            <label className="text-xs font-medium text-ink-mid">{label}</label>
            <input
              type="datetime-local"
              value={value}
              onChange={(e) => onChange(e.target.value)}
              className="w-full rounded-xl border border-line bg-bg-elevated px-4 py-2.5 text-sm text-ink-bright outline-none focus:border-accent/60"
            />
          </div>
        ))}
        <div className="space-y-1.5">
          <label className="text-xs font-medium text-ink-mid">Notas (opcional)</label>
          <textarea
            value={notes}
            onChange={(e) => setNotes(e.target.value)}
            rows={3}
            placeholder="Añade notas sobre esta jornada..."
            className="w-full rounded-xl border border-line bg-bg-elevated px-4 py-2.5 text-sm text-ink-bright outline-none focus:border-accent/60 resize-none"
          />
        </div>
        <div className="flex gap-3 justify-end pt-2">
          <button
            onClick={onClose}
            className="rounded-xl border border-line px-4 py-2 text-sm text-ink-mid hover:bg-bg-elevated transition-colors"
          >
            Cancelar
          </button>
          <button
            onClick={handleSave}
            disabled={createEntry.isPending}
            className="flex items-center gap-2 rounded-xl bg-accent px-4 py-2 text-sm font-semibold text-bg-base hover:bg-accent-dim disabled:opacity-50 transition-all"
          >
            {createEntry.isPending && <Loader2 className="h-3.5 w-3.5 animate-spin" />}
            Crear
          </button>
        </div>
      </div>
    </Modal>
  )
}

export default function History() {
  const [viewMonth, setViewMonth] = useState(new Date())
  const [selectedDate, setSelectedDate] = useState<string | null>(null)
  const { toast } = useToast()
  const [deleteId, setDeleteId] = useState<string | null>(null)
  const [editEntry, setEditEntry] = useState<TimeEntry | null>(null)
  const [showAddEntry, setShowAddEntry] = useState(false)

  const monthStart = startOfMonth(viewMonth)
  const monthEnd = endOfMonth(viewMonth)

  const { data: entries = [], isLoading } = useTimeEntries({
    startDate: format(monthStart, 'yyyy-MM-dd'),
    endDate: format(monthEnd, 'yyyy-MM-dd'),
  })

  const deleteEntry = useDeleteEntry()

  const hoursMap = useMemo(() => {
    const map = new Map<string, number>()
    entries.forEach((e) => {
      const prev = map.get(e.date) || 0
      map.set(e.date, prev + calcWorkedHours(e))
    })
    return map
  }, [entries])

  const entriesMap = useMemo(() => {
    const map = new Map<string, TimeEntry[]>()
    entries.forEach((e) => {
      if (!map.has(e.date)) map.set(e.date, [])
      map.get(e.date)!.push(e)
    })
    return map
  }, [entries])

  const calendarDays = useMemo(() => {
    const start = startOfWeek(monthStart, { weekStartsOn: 1 })
    const end = endOfWeek(monthEnd, { weekStartsOn: 1 })
    return eachDayOfInterval({ start, end })
  }, [viewMonth])

  const handleDelete = async () => {
    if (!deleteId) return
    try {
      await deleteEntry.mutateAsync(deleteId)
      toast('Registro eliminado', 'success')
    } catch {
      toast('Error al eliminar', 'error')
    } finally {
      setDeleteId(null)
    }
  }

  const selectedEntries = selectedDate ? (entriesMap.get(selectedDate) || []) : []
  const selectedHours = selectedDate ? (hoursMap.get(selectedDate) || 0) : 0

  return (
    <div className="flex flex-col gap-5">
      {/* Calendar + Details */}
      <div className="grid grid-cols-1 lg:grid-cols-[1fr_300px] gap-5">

        {/* Left: Monthly calendar */}
        <div className="rounded-2xl border border-card-border bg-card shadow-card p-5">

          {/* Month navigation */}
          <div className="flex items-center justify-between mb-5">
            <button
              onClick={() => setViewMonth(subMonths(viewMonth, 1))}
              className="flex h-8 w-8 items-center justify-center rounded-xl border border-card-border bg-canvas text-on-canvas-mid hover:text-on-canvas hover:border-on-canvas/20 transition-colors"
            >
              <ChevronLeft className="h-4 w-4" />
            </button>
            <h2 className="font-syne text-base font-bold text-on-canvas capitalize">
              {format(viewMonth, 'MMMM yyyy', { locale: es })}
            </h2>
            <button
              onClick={() => setViewMonth(addMonths(viewMonth, 1))}
              className="flex h-8 w-8 items-center justify-center rounded-xl border border-card-border bg-canvas text-on-canvas-mid hover:text-on-canvas hover:border-on-canvas/20 transition-colors"
            >
              <ChevronRight className="h-4 w-4" />
            </button>
          </div>

          {/* Day of week headers */}
          <div className="grid grid-cols-7 mb-2">
            {DAY_HEADERS.map((d) => (
              <div key={d} className="text-center text-[11px] font-semibold text-on-canvas-dim py-1">
                {d}
              </div>
            ))}
          </div>

          {/* Calendar grid */}
          {isLoading ? (
            <div className="flex items-center justify-center py-16">
              <Loader2 className="h-5 w-5 animate-spin text-accent" />
            </div>
          ) : (
            <div className="grid grid-cols-7 gap-1">
              {calendarDays.map((day) => {
                const dateStr = format(day, 'yyyy-MM-dd')
                const inMonth = isSameMonth(day, viewMonth)
                const today = isToday(day)
                const worked = hoursMap.get(dateStr) || 0
                const hasWork = worked > 0 && inMonth
                const isSelected = selectedDate === dateStr && inMonth

                return (
                  <button
                    key={dateStr}
                    onClick={() => inMonth && setSelectedDate(isSelected ? null : dateStr)}
                    disabled={!inMonth}
                    className={cn(
                      'relative flex flex-col items-center justify-start rounded-xl px-1 py-2 min-h-[58px] transition-all',
                      !inMonth && 'opacity-20 cursor-default pointer-events-none',
                      inMonth && !isSelected && !hasWork && !today && 'hover:bg-canvas',
                      inMonth && hasWork && !isSelected && 'bg-accent/10 hover:bg-accent/20',
                      inMonth && today && !isSelected && 'ring-2 ring-accent ring-offset-1 ring-offset-card',
                      isSelected && 'bg-accent shadow-accent/20 shadow-md',
                    )}
                  >
                    <span
                      className={cn(
                        'text-xs font-semibold leading-none',
                        !inMonth && 'text-on-canvas-dim',
                        inMonth && !isSelected && 'text-on-canvas',
                        isSelected && 'text-bg-sidebar',
                      )}
                    >
                      {format(day, 'd')}
                    </span>
                    {hasWork && (
                      <span
                        className={cn(
                          'mt-1.5 text-[9px] font-bold leading-none',
                          isSelected ? 'text-bg-sidebar/80' : 'text-accent-dim',
                        )}
                      >
                        {formatWorked(worked)}
                      </span>
                    )}
                  </button>
                )
              })}
            </div>
          )}
        </div>

        {/* Right: Day details panel */}
        <div className="rounded-2xl border border-card-border bg-card shadow-card p-5">
          {!selectedDate ? (
            <div className="flex h-full min-h-[300px] flex-col items-center justify-center text-center">
              <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-canvas mb-3">
                <Calendar className="h-6 w-6 text-on-canvas-dim" />
              </div>
              <p className="font-syne text-sm font-bold text-on-canvas-mid">Selecciona un día</p>
              <p className="text-xs text-on-canvas-dim mt-1 max-w-[200px]">
                Haz clic en cualquier día para ver los registros
              </p>
            </div>
          ) : (
            <div>
              {/* Selected day header */}
              <div className="flex items-start justify-between mb-4">
                <div>
                  <p className="font-syne text-sm font-bold text-on-canvas capitalize">
                    {format(new Date(selectedDate + 'T12:00:00'), "EEEE d", { locale: es })}
                  </p>
                  <p className="text-xs text-on-canvas-mid capitalize">
                    {format(new Date(selectedDate + 'T12:00:00'), "MMMM yyyy", { locale: es })}
                  </p>
                </div>
                <div className="flex items-center gap-2 shrink-0">
                  {selectedHours > 0 && (
                    <span className="font-mono text-xs font-bold text-accent-dim bg-accent/10 border border-accent/20 rounded-lg px-2.5 py-1">
                      {formatWorked(selectedHours)}
                    </span>
                  )}
                  <button
                    onClick={() => setShowAddEntry(true)}
                    className="flex h-7 w-7 items-center justify-center rounded-lg border border-card-border bg-canvas text-on-canvas-dim hover:text-on-canvas hover:border-on-canvas/20 transition-colors"
                    title="Añadir jornada"
                  >
                    <Plus className="h-3.5 w-3.5" />
                  </button>
                </div>
              </div>

              {/* Entries list */}
              {selectedEntries.length === 0 ? (
                <div className="flex flex-col items-center justify-center py-8 text-center">
                  <Clock className="h-8 w-8 text-on-canvas-dim mb-2" />
                  <p className="text-sm font-medium text-on-canvas-mid">Sin registros</p>
                  <p className="text-xs text-on-canvas-dim mt-0.5">No hay jornadas este día</p>
                </div>
              ) : (
                <div className="space-y-2">
                  {selectedEntries.map((entry) => (
                    <EntryCard
                      key={entry.id}
                      entry={entry}
                      onDelete={setDeleteId}
                      onEdit={setEditEntry}
                    />
                  ))}
                </div>
              )}
            </div>
          )}
        </div>
      </div>

      <ConfirmModal
        open={Boolean(deleteId)}
        onClose={() => setDeleteId(null)}
        onConfirm={handleDelete}
        title="Eliminar registro"
        description="Esta acción no se puede deshacer. ¿Confirmas que quieres eliminar este registro?"
        confirmLabel="Eliminar"
        variant="danger"
        isLoading={deleteEntry.isPending}
      />
      <EditModal entry={editEntry} onClose={() => setEditEntry(null)} />
      {showAddEntry && (
        <AddEntryModal
          defaultDate={selectedDate}
          onClose={() => setShowAddEntry(false)}
        />
      )}
    </div>
  )
}
