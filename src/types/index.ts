export type EntryStatus = 'active' | 'paused' | 'completed'
export type PauseType = 'meal' | 'break' | 'other'

export interface Profile {
  id: string
  full_name: string
  avatar_url?: string
  daily_hours_goal?: number | null
  created_at: string
  updated_at: string
}

export interface TimeEntry {
  id: string
  user_id: string
  date: string
  clock_in: string
  clock_out: string | null
  total_hours: number | null
  status: EntryStatus
  edited_manually: boolean
  notes?: string | null
  created_at: string
  updated_at: string
  pauses?: Pause[]
}

export interface Pause {
  id: string
  time_entry_id: string
  start_time: string
  end_time: string | null
  type: PauseType
  duration: number | null
  created_at: string
  updated_at: string
}

export interface DailyStats {
  date: string
  totalWorked: number
  totalPaused: number
  entries: number
}

export interface WeeklyStats {
  totalHours: number
  averageDaily: number
  daysWorked: number
  dailyData: { day: string; hours: number; label: string }[]
}

export interface MonthlyStats {
  totalHours: number
  averageDaily: number
  daysWorked: number
  weeklyData: { week: string; hours: number }[]
}

export type ToastVariant = 'success' | 'error' | 'warning' | 'info'

export interface Toast {
  id: string
  message: string
  variant: ToastVariant
}
