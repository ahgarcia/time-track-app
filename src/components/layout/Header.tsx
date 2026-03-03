import { useState, useRef, useEffect } from 'react'
import { useAuth } from '@/contexts/AuthContext'
import { useTheme } from '@/contexts/ThemeContext'
import { useNavigate, useLocation } from 'react-router-dom'
import { format } from 'date-fns'
import { es } from 'date-fns/locale'
import { Bell, BellOff, Sun, Moon } from 'lucide-react'

const PAGE_META: Record<string, { title: string; subtitle: string }> = {
  '/': { title: 'Control Horario', subtitle: '¡Gestiona tu tiempo de trabajo!' },
  '/history': { title: 'Historial', subtitle: 'Revisa tus registros' },
  '/reports': { title: 'Reportes', subtitle: 'Analiza tu tiempo de trabajo' },
  '/profile': { title: 'Perfil', subtitle: 'Tu información personal' },
}

function getGreeting(): string {
  const h = new Date().getHours()
  if (h < 12) return 'Buenos días'
  if (h < 19) return 'Buenas tardes'
  return 'Buenas noches'
}

export function Header() {
  const { profile } = useAuth()
  const { theme, toggleTheme } = useTheme()
  const navigate = useNavigate()
  const { pathname } = useLocation()
  const [showNotifications, setShowNotifications] = useState(false)
  const notifRef = useRef<HTMLDivElement>(null)

  const meta = PAGE_META[pathname] ?? { title: 'TimeTrack', subtitle: '' }
  const today = format(new Date(), "d MMM yyyy", { locale: es })
  const firstName = profile?.full_name?.split(' ')[0] || 'Usuario'

  // Cierra el dropdown al hacer clic fuera
  useEffect(() => {
    function handleClickOutside(e: MouseEvent) {
      if (notifRef.current && !notifRef.current.contains(e.target as Node)) {
        setShowNotifications(false)
      }
    }
    if (showNotifications) {
      document.addEventListener('mousedown', handleClickOutside)
    }
    return () => document.removeEventListener('mousedown', handleClickOutside)
  }, [showNotifications])

  return (
    <header className="flex h-[70px] shrink-0 items-center gap-4 border-b border-card-border bg-canvas px-6">

      {/* Left: user avatar + greeting */}
      <button
        onClick={() => navigate('/profile')}
        className="flex shrink-0 items-center gap-3 hover:opacity-80 transition-opacity"
      >
        <div className="flex h-10 w-10 items-center justify-center rounded-full bg-accent font-syne font-bold text-bg-sidebar text-base border-2 border-accent/30">
          {profile?.full_name?.charAt(0).toUpperCase() || '?'}
        </div>
        <div className="hidden md:block text-left">
          <p className="text-[11px] text-on-canvas-dim leading-none mb-0.5">{getGreeting()}</p>
          <p className="text-sm font-bold text-on-canvas leading-none">{firstName}</p>
        </div>
      </button>

      {/* Center: page title */}
      <div className="flex-1 text-center">
        <h1 className="font-syne text-[1.15rem] font-bold text-on-canvas leading-tight">
          {meta.title}
        </h1>
        <p className="text-[11px] text-on-canvas-dim leading-none mt-0.5">{meta.subtitle}</p>
      </div>

      {/* Right: date + bell */}
      <div className="flex shrink-0 items-center gap-2.5">

        {/* Date + Hoy */}
        <div className="hidden sm:flex items-center gap-1 rounded-xl border border-card-border bg-card px-3 py-2">
          <span className="text-xs text-on-canvas-mid">{today}</span>
          <div className="h-3 w-px bg-card-border mx-1" />
          <span className="text-xs font-bold text-on-canvas">Hoy</span>
        </div>

        {/* Theme toggle */}
        <button
          onClick={toggleTheme}
          className="flex h-9 w-9 items-center justify-center rounded-xl border border-card-border bg-card text-on-canvas-dim hover:text-on-canvas transition-colors"
          title={theme === 'dark' ? 'Cambiar a modo claro' : 'Cambiar a modo oscuro'}
        >
          {theme === 'dark' ? <Sun className="h-4 w-4" /> : <Moon className="h-4 w-4" />}
        </button>

        {/* Notification bell */}
        <div ref={notifRef} className="relative">
          <button
            onClick={() => setShowNotifications((v) => !v)}
            className="flex h-9 w-9 items-center justify-center rounded-xl border border-card-border bg-card text-on-canvas-dim hover:text-on-canvas transition-colors"
          >
            <Bell className="h-4 w-4" />
          </button>

          {/* Dropdown */}
          {showNotifications && (
            <div className="absolute right-0 top-full mt-2 w-64 rounded-2xl border border-card-border bg-card shadow-card-md z-50 animate-fade-in">
              <div className="flex items-center gap-2 px-4 py-3 border-b border-card-border">
                <Bell className="h-4 w-4 text-on-canvas-dim" />
                <span className="text-sm font-semibold text-on-canvas">Notificaciones</span>
              </div>
              <div className="flex flex-col items-center justify-center py-8 text-center">
                <BellOff className="h-8 w-8 text-on-canvas-dim/30 mb-2" />
                <p className="text-sm font-medium text-on-canvas-mid">Sin notificaciones</p>
                <p className="text-xs text-on-canvas-dim mt-0.5">Estás al día</p>
              </div>
            </div>
          )}
        </div>
      </div>
    </header>
  )
}
