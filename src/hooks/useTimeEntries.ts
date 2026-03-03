import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query'
import { supabase } from '@/lib/supabase'
import { useAuth } from '@/contexts/AuthContext'
import { calcWorkedHours } from '@/lib/calculations'
import type { TimeEntry } from '@/types'

interface FetchOptions {
  startDate?: string
  endDate?: string
}

export function useTimeEntries(options: FetchOptions = {}) {
  const { user } = useAuth()
  const { startDate, endDate } = options

  return useQuery({
    queryKey: ['time_entries', user?.id, startDate, endDate],
    queryFn: async () => {
      if (!user) return []
      let query = supabase
        .from('time_entries')
        .select('*, pauses(*)')
        .eq('user_id', user.id)
        .order('clock_in', { ascending: false })

      if (startDate) query = query.gte('date', startDate)
      if (endDate) query = query.lte('date', endDate)

      const { data, error } = await query
      if (error) throw error
      return (data || []) as TimeEntry[]
    },
    enabled: Boolean(user),
  })
}

export function useDeleteEntry() {
  const qc = useQueryClient()
  return useMutation({
    mutationFn: async (id: string) => {
      const { error } = await supabase.from('time_entries').delete().eq('id', id)
      if (error) throw error
    },
    onSuccess: () => qc.invalidateQueries({ queryKey: ['time_entries'] }),
  })
}

export function useUpdateEntry() {
  const qc = useQueryClient()
  return useMutation({
    mutationFn: async ({
      id,
      data,
    }: {
      id: string
      data: Partial<TimeEntry>
    }) => {
      // Recalculate total_hours if clock_out changed
      let updateData = { ...data, edited_manually: true }

      if (data.clock_out && data.clock_in) {
        const mockEntry = {
          ...data,
          pauses: [],
        } as TimeEntry
        updateData.total_hours = calcWorkedHours(mockEntry)
      }

      const { error } = await supabase
        .from('time_entries')
        .update(updateData)
        .eq('id', id)
      if (error) throw error
    },
    onSuccess: () => qc.invalidateQueries({ queryKey: ['time_entries'] }),
  })
}

export function useCreateEntry() {
  const qc = useQueryClient()
  const { user } = useAuth()
  return useMutation({
    mutationFn: async (data: {
      date: string
      clock_in: string
      clock_out: string
      notes?: string | null
    }) => {
      if (!user) throw new Error('No autenticado')
      const mockEntry = { clock_in: data.clock_in, clock_out: data.clock_out, pauses: [] } as unknown as TimeEntry
      const total_hours = calcWorkedHours(mockEntry)
      const { error } = await supabase.from('time_entries').insert({
        user_id: user.id,
        date: data.date,
        clock_in: new Date(data.clock_in).toISOString(),
        clock_out: new Date(data.clock_out).toISOString(),
        total_hours,
        status: 'completed',
        edited_manually: true,
        notes: data.notes || null,
      })
      if (error) throw error
    },
    onSuccess: () => qc.invalidateQueries({ queryKey: ['time_entries'] }),
  })
}
