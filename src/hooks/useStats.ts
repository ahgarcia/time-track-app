import { useMemo } from 'react'
import { startOfMonth, endOfMonth, format } from 'date-fns'
import { useTimeEntries } from '@/hooks/useTimeEntries'
import { getWeeklyStats, getMonthlyStats } from '@/lib/calculations'

export function useWeeklyStats() {
  const { data: entries = [] } = useTimeEntries()
  return useMemo(() => getWeeklyStats(entries), [entries])
}

export function useMonthlyStats(date: Date = new Date()) {
  const startDate = format(startOfMonth(date), 'yyyy-MM-dd')
  const endDate = format(endOfMonth(date), 'yyyy-MM-dd')
  const { data: entries = [] } = useTimeEntries({ startDate, endDate })
  return useMemo(() => getMonthlyStats(entries), [entries])
}

export function useTodayStats() {
  const today = format(new Date(), 'yyyy-MM-dd')
  const { data: entries = [] } = useTimeEntries({ startDate: today, endDate: today })
  return useMemo(() => {
    const todayEntries = entries.filter((e) => e.date === today)
    return {
      entries: todayEntries,
      count: todayEntries.length,
    }
  }, [entries, today])
}
