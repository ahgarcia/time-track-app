import {
  createContext,
  useContext,
  useEffect,
  useState,
  useCallback,
  useRef,
  type ReactNode,
} from 'react'
import { useQueryClient } from '@tanstack/react-query'
import { supabase } from '@/lib/supabase'
import { useAuth } from '@/contexts/AuthContext'
import { calcWorkedSeconds, calcPauseMinutes } from '@/lib/calculations'
import { getTodayString } from '@/lib/utils'
import type { TimeEntry, Pause, PauseType } from '@/types'

interface TimeTrackingContextType {
  currentEntry: TimeEntry | null
  currentPause: Pause | null
  elapsedSeconds: number
  pauseSeconds: number
  isLoading: boolean
  clockIn: () => Promise<void>
  clockOut: () => Promise<void>
  startPause: (type: PauseType) => Promise<void>
  endPause: () => Promise<void>
}

const TimeTrackingContext = createContext<TimeTrackingContextType | null>(null)

export function TimeTrackingProvider({ children }: { children: ReactNode }) {
  const { user } = useAuth()
  const qc = useQueryClient()
  const [currentEntry, setCurrentEntry] = useState<TimeEntry | null>(null)
  const [currentPause, setCurrentPause] = useState<Pause | null>(null)
  const [elapsedSeconds, setElapsedSeconds] = useState(0)
  const [pauseSeconds, setPauseSeconds] = useState(0)
  const [isLoading, setIsLoading] = useState(true)
  const tickRef = useRef<ReturnType<typeof setInterval> | null>(null)

  const loadActiveEntry = useCallback(async () => {
    if (!user) return
    setIsLoading(true)
    try {
      const { data: entries } = await supabase
        .from('time_entries')
        .select('*, pauses(*)')
        .eq('user_id', user.id)
        .in('status', ['active', 'paused'])
        .order('clock_in', { ascending: false })
        .limit(1)

      if (entries && entries.length > 0) {
        const entry = entries[0] as TimeEntry
        setCurrentEntry(entry)
        const activePause = (entry.pauses || []).find((p) => p.end_time === null) || null
        setCurrentPause(activePause)
      } else {
        setCurrentEntry(null)
        setCurrentPause(null)
      }
    } finally {
      setIsLoading(false)
    }
  }, [user])

  useEffect(() => {
    loadActiveEntry()
  }, [loadActiveEntry])

  // Tick every second to update elapsed time
  useEffect(() => {
    if (tickRef.current) clearInterval(tickRef.current)

    if (!currentEntry) {
      setElapsedSeconds(0)
      setPauseSeconds(0)
      return
    }

    const tick = () => {
      if (currentEntry.status === 'active') {
        const pauses = currentEntry.pauses || []
        const worked = calcWorkedSeconds(currentEntry.clock_in, null, pauses)
        setElapsedSeconds(worked)
        const pauseMin = calcPauseMinutes(pauses)
        setPauseSeconds(pauseMin * 60)
      } else if (currentEntry.status === 'paused' && currentPause) {
        const pauseSec = Math.floor(
          (Date.now() - new Date(currentPause.start_time).getTime()) / 1000
        )
        const pauses = currentEntry.pauses || []
        const completedPauseSec = calcPauseMinutes(pauses.filter((p) => p.end_time)) * 60
        setPauseSeconds(completedPauseSec + pauseSec)
      }
    }

    tick()
    tickRef.current = setInterval(tick, 1000)
    return () => {
      if (tickRef.current) clearInterval(tickRef.current)
    }
  }, [currentEntry, currentPause])

  const clockIn = async () => {
    if (!user) throw new Error('No autenticado')
    if (currentEntry) throw new Error('Ya tienes una jornada activa')

    const now = new Date().toISOString()
    const { data, error } = await supabase
      .from('time_entries')
      .insert({
        user_id: user.id,
        date: getTodayString(),
        clock_in: now,
        status: 'active',
      })
      .select('*, pauses(*)')
      .single()

    if (error) throw error
    setCurrentEntry(data as TimeEntry)
    setCurrentPause(null)
    qc.invalidateQueries({ queryKey: ['time_entries'] })
  }

  const clockOut = async () => {
    if (!user || !currentEntry) throw new Error('No hay jornada activa')

    // Close any active pause first
    if (currentPause) await endPause()

    const now = new Date().toISOString()
    const pauses = currentEntry.pauses || []
    const workedSec = calcWorkedSeconds(currentEntry.clock_in, now, pauses)
    const totalHours = Math.round((workedSec / 3600) * 100) / 100

    const { error } = await supabase
      .from('time_entries')
      .update({
        clock_out: now,
        total_hours: totalHours,
        status: 'completed',
      })
      .eq('id', currentEntry.id)

    if (error) throw error

    setCurrentEntry(null)
    setCurrentPause(null)
    setElapsedSeconds(0)
    setPauseSeconds(0)
    qc.invalidateQueries({ queryKey: ['time_entries'] })
  }

  const startPause = async (type: PauseType) => {
    if (!user || !currentEntry) throw new Error('No hay jornada activa')
    if (currentPause) throw new Error('Ya hay una pausa activa')

    const now = new Date().toISOString()
    const { data: pause, error: pauseError } = await supabase
      .from('pauses')
      .insert({
        time_entry_id: currentEntry.id,
        start_time: now,
        type,
      })
      .select()
      .single()

    if (pauseError) throw pauseError

    const { error: entryError } = await supabase
      .from('time_entries')
      .update({ status: 'paused' })
      .eq('id', currentEntry.id)

    if (entryError) throw entryError

    const updatedEntry = {
      ...currentEntry,
      status: 'paused' as const,
      pauses: [...(currentEntry.pauses || []), pause as Pause],
    }
    setCurrentEntry(updatedEntry)
    setCurrentPause(pause as Pause)
    qc.invalidateQueries({ queryKey: ['time_entries'] })
  }

  const endPause = async () => {
    if (!user || !currentEntry || !currentPause) throw new Error('No hay pausa activa')

    const now = new Date().toISOString()
    const duration = Math.round(
      (new Date(now).getTime() - new Date(currentPause.start_time).getTime()) / 60000
    )

    const { error: pauseError } = await supabase
      .from('pauses')
      .update({ end_time: now, duration })
      .eq('id', currentPause.id)

    if (pauseError) throw pauseError

    const { error: entryError } = await supabase
      .from('time_entries')
      .update({ status: 'active' })
      .eq('id', currentEntry.id)

    if (entryError) throw entryError

    const updatedPause = { ...currentPause, end_time: now, duration }
    const updatedEntry = {
      ...currentEntry,
      status: 'active' as const,
      pauses: (currentEntry.pauses || []).map((p) =>
        p.id === currentPause.id ? updatedPause : p
      ),
    }
    setCurrentEntry(updatedEntry)
    setCurrentPause(null)
    qc.invalidateQueries({ queryKey: ['time_entries'] })
  }

  return (
    <TimeTrackingContext.Provider
      value={{
        currentEntry,
        currentPause,
        elapsedSeconds,
        pauseSeconds,
        isLoading,
        clockIn,
        clockOut,
        startPause,
        endPause,
      }}
    >
      {children}
    </TimeTrackingContext.Provider>
  )
}

export function useTimeTracking() {
  const ctx = useContext(TimeTrackingContext)
  if (!ctx) throw new Error('useTimeTracking must be used within TimeTrackingProvider')
  return ctx
}
