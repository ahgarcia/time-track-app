import { createClient } from '@supabase/supabase-js'

const supabaseUrl = import.meta.env.VITE_SUPABASE_URL || ''
const supabaseAnonKey = import.meta.env.VITE_SUPABASE_ANON_KEY || ''

export const supabaseConfigured =
  Boolean(supabaseUrl) &&
  supabaseUrl !== 'https://tu-proyecto.supabase.co' &&
  Boolean(supabaseAnonKey) &&
  supabaseAnonKey !== 'tu_clave_publica_anon'

export const supabase = createClient(
  supabaseUrl || 'https://placeholder.supabase.co',
  supabaseAnonKey || 'placeholder_key',
  {
    auth: {
      persistSession: true,
      autoRefreshToken: true,
    },
  }
)
