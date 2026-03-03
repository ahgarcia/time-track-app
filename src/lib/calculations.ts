import {
  differenceInSeconds,
  differenceInMinutes,
  startOfWeek,
  endOfWeek,
  eachDayOfInterval,
  format,
  isWithinInterval,
  parseISO,
} from 'date-fns'
import { es } from 'date-fns/locale'
import type { TimeEntry, Pause, WeeklyStats, MonthlyStats } from '@/types'

export function calcWorkedSeconds(
  clockIn: string,
  clockOut: string | null,
  pauses: Pause[]
): number {
  const end = clockOut ? new Date(clockOut) : new Date()
  const totalSec = differenceInSeconds(end, new Date(clockIn))

  const pauseSec = pauses
    .filter((p) => p.end_time !== null)
    .reduce((acc, p) => {
      return acc + differenceInSeconds(new Date(p.end_time!), new Date(p.start_time))
    }, 0)

  return Math.max(0, totalSec - pauseSec)
}

export function calcWorkedHours(entry: TimeEntry): number {
  if (!entry.clock_out) return 0
  const pauses = entry.pauses || []
  const pauseMinutes = pauses
    .filter((p) => p.end_time !== null)
    .reduce((acc, p) => {
      return acc + differenceInMinutes(new Date(p.end_time!), new Date(p.start_time))
    }, 0)
  const totalMinutes = differenceInMinutes(
    new Date(entry.clock_out),
    new Date(entry.clock_in)
  )
  return Math.max(0, (totalMinutes - pauseMinutes) / 60)
}

export function calcPauseMinutes(pauses: Pause[]): number {
  return pauses
    .filter((p) => p.end_time !== null)
    .reduce((acc, p) => {
      return acc + differenceInMinutes(new Date(p.end_time!), new Date(p.start_time))
    }, 0)
}

export function getWeeklyStats(entries: TimeEntry[]): WeeklyStats {
  const now = new Date()
  const weekStart = startOfWeek(now, { weekStartsOn: 1 })
  const weekEnd = endOfWeek(now, { weekStartsOn: 1 })

  const days = eachDayOfInterval({ start: weekStart, end: weekEnd })

  const dailyData = days.map((day) => {
    const dayStr = format(day, 'yyyy-MM-dd')
    const dayEntries = entries.filter((e) => e.date === dayStr && e.clock_out)
    const hours = dayEntries.reduce((acc, e) => acc + calcWorkedHours(e), 0)
    return {
      day: format(day, 'EEE', { locale: es }),
      label: format(day, 'EEE', { locale: es }),
      hours: Math.round(hours * 10) / 10,
    }
  })

  const weekEntries = entries.filter((e) => {
    try {
      const date = parseISO(e.date)
      return isWithinInterval(date, { start: weekStart, end: weekEnd }) && e.clock_out
    } catch {
      return false
    }
  })

  const totalHours =
    Math.round(weekEntries.reduce((acc, e) => acc + calcWorkedHours(e), 0) * 10) / 10

  const daysWorked = new Set(weekEntries.map((e) => e.date)).size

  return {
    totalHours,
    averageDaily: daysWorked > 0 ? Math.round((totalHours / daysWorked) * 10) / 10 : 0,
    daysWorked,
    dailyData,
  }
}

export function getMonthlyStats(entries: TimeEntry[]): MonthlyStats {
  const completed = entries.filter((e) => e.clock_out)

  const totalHours =
    Math.round(completed.reduce((acc, e) => acc + calcWorkedHours(e), 0) * 10) / 10
  const daysWorked = new Set(completed.map((e) => e.date)).size

  const weeklyMap = new Map<string, number>()
  completed.forEach((e) => {
    const week = `Sem ${format(parseISO(e.date), 'w', { locale: es })}`
    const prev = weeklyMap.get(week) || 0
    weeklyMap.set(week, prev + calcWorkedHours(e))
  })

  const weeklyData = Array.from(weeklyMap.entries())
    .map(([week, hours]) => ({ week, hours: Math.round(hours * 10) / 10 }))
    .slice(-6)

  return {
    totalHours,
    averageDaily: daysWorked > 0 ? Math.round((totalHours / daysWorked) * 10) / 10 : 0,
    daysWorked,
    weeklyData,
  }
}
