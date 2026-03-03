import { useState, useEffect } from 'react'
import { NavLink, useNavigate } from 'react-router-dom'
import {
  LayoutDashboard,
  History,
  BarChart3,
  User,
  LogOut,
  Clock,
  Rocket,
  X,
} from 'lucide-react'
import { cn } from '@/lib/utils'
import { useAuth } from '@/contexts/AuthContext'
import { useTimeTracking } from '@/contexts/TimeTrackingContext'
import { useToast } from '@/contexts/ToastContext'

const navItems = [
  { to: '/', label: 'Dashboard', icon: LayoutDashboard, end: true, badge: 0 },
  { to: '/history', label: 'Historial', icon: History, end: false, badge: 0 },
  { to: '/reports', label: 'Reportes', icon: BarChart3, end: false, badge: 1 },
  { to: '/profile', label: 'Perfil', icon: User, end: false, badge: 0 },
]

const PRO_FEATURES = [
  'Exportación PDF & Excel con un clic',
  'Proyectos y clientes ilimitados',
  'Objetivos avanzados por proyecto',
  'Análisis inteligente de productividad',
  'Soporte prioritario garantizado',
]

function ProModal({ onClose }: { onClose: () => void }) {
  const { toast } = useToast()

  useEffect(() => {
    const handleKey = (e: KeyboardEvent) => { if (e.key === 'Escape') onClose() }
    document.addEventListener('keydown', handleKey)
    return () => document.removeEventListener('keydown', handleKey)
  }, [onClose])

  const handleNotify = () => {
    toast('¡Te avisaremos en cuanto esté listo!', 'success')
    onClose()
  }

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
      {/* Backdrop */}
      <div
        className="absolute inset-0 bg-black/80 backdrop-blur-sm animate-fade-in"
        onClick={onClose}
      />

      {/* Card wrapper */}
      <div className="relative z-10 w-full max-w-sm animate-scale-in">

        {/* External glow */}
        <div className="absolute -inset-3 rounded-3xl bg-gradient-to-br from-accent/20 via-transparent to-[#7C3AED]/20 blur-2xl pointer-events-none" />

        <div className="relative rounded-2xl border border-line bg-bg-surface overflow-hidden shadow-modal">

          {/* Top gradient bar */}
          <div className="h-[2px] bg-gradient-to-r from-accent via-[#7C3AED] to-transparent" />

          {/* Header */}
          <div className="flex items-center justify-between px-5 py-4">
            <div className="flex items-center gap-2">
              <span className="inline-flex items-center gap-1.5 rounded-lg border border-accent/40 bg-accent/10 px-2.5 py-1 text-[11px] font-bold font-mono text-accent tracking-widest uppercase">
                <Rocket className="h-3 w-3" strokeWidth={2.5} />
                PRO
              </span>
              <span className="rounded-lg border border-white/10 bg-white/5 px-2.5 py-1 text-[11px] font-semibold text-ink-dim tracking-widest uppercase">
                Próximamente
              </span>
            </div>
            <button
              onClick={onClose}
              className="rounded-lg p-1.5 text-ink-dim hover:bg-bg-elevated hover:text-ink-bright transition-colors"
            >
              <X className="h-4 w-4" />
            </button>
          </div>

          {/* Hero */}
          <div className="px-5 pb-5">
            <div className="relative flex items-center gap-4 rounded-xl border border-white/5 bg-gradient-to-br from-bg-elevated to-bg-elevated/40 p-4 overflow-hidden">
              {/* Corner glow */}
              <div className="absolute top-0 right-0 h-24 w-24 bg-accent/8 rounded-bl-3xl blur-xl pointer-events-none" />

              {/* Icon with pulse */}
              <div className="relative shrink-0">
                <div className="flex h-11 w-11 items-center justify-center rounded-xl border border-accent/25 bg-accent/15">
                  <Rocket className="h-5 w-5 text-accent" strokeWidth={2} />
                </div>
                <span className="absolute -top-0.5 -right-0.5 flex h-2.5 w-2.5">
                  <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-accent opacity-50" />
                  <span className="relative inline-flex h-2.5 w-2.5 rounded-full bg-accent" />
                </span>
              </div>

              <div className="relative">
                <p className="font-syne text-[15px] font-bold text-ink-bright leading-snug">
                  Eleva tu productividad<br />al siguiente nivel
                </p>
                <p className="text-[11px] text-ink-dim mt-1">
                  Estamos construyendo algo especial.
                </p>
              </div>
            </div>
          </div>

          {/* Features */}
          <div className="px-5 pb-5">
            <p className="text-[10px] font-bold text-ink-dim uppercase tracking-widest mb-3">
              Incluido en Pro
            </p>
            <div className="space-y-2.5">
              {PRO_FEATURES.map((feature) => (
                <div key={feature} className="flex items-center gap-2.5">
                  <div className="h-1.5 w-1.5 shrink-0 rounded-full bg-accent/70" />
                  <span className="text-[13px] text-ink-mid">{feature}</span>
                </div>
              ))}
            </div>
          </div>

          {/* Divider */}
          <div className="mx-5 h-px bg-gradient-to-r from-transparent via-line to-transparent mb-5" />

          {/* CTA */}
          <div className="px-5 pb-6">
            <button
              onClick={handleNotify}
              className="group relative w-full overflow-hidden rounded-xl bg-accent py-3 text-sm font-bold text-bg-sidebar hover:bg-accent-dim active:scale-[0.98] transition-all"
            >
              {/* Shimmer on hover */}
              <span className="absolute inset-0 translate-x-[-100%] bg-gradient-to-r from-transparent via-white/20 to-transparent group-hover:translate-x-[100%] transition-transform duration-700" />
              <span className="relative">Avisadme cuando esté disponible →</span>
            </button>
            <p className="text-center text-[11px] text-ink-dim mt-3 leading-snug">
              Sin compromiso · Plan básico gratuito para siempre
            </p>
          </div>

        </div>
      </div>
    </div>
  )
}

export function Sidebar() {
  const { signOut } = useAuth()
  const { currentEntry } = useTimeTracking()
  const { toast } = useToast()
  const navigate = useNavigate()
  const [showProModal, setShowProModal] = useState(false)

  const handleSignOut = async () => {
    if (currentEntry) {
      const confirmed = window.confirm(
        'Tienes una jornada activa. ¿Seguro que quieres cerrar sesión?'
      )
      if (!confirmed) return
    }
    try {
      await signOut()
      navigate('/login')
    } catch {
      toast('Error al cerrar sesión', 'error')
    }
  }

  return (
    <>
    <aside className="flex h-screen w-[260px] shrink-0 flex-col bg-bg-sidebar">
      {/* Brand */}
      <div className="flex items-center gap-2.5 px-5 py-6">
        <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-accent">
          <Clock className="h-4 w-4 text-bg-sidebar" strokeWidth={2.5} />
        </div>
        <span className="font-syne text-[18px] font-bold tracking-tight text-ink-bright">
          TimeTrack
        </span>
      </div>

      {/* Navigation */}
      <nav className="flex flex-col gap-0.5 px-3 flex-1">
        {navItems.map(({ to, label, icon: Icon, end, badge }) => (
          <NavLink
            key={to}
            to={to}
            end={end}
            className={({ isActive }) =>
              cn(
                'flex items-center gap-3 rounded-xl px-3.5 py-2.5 text-sm transition-all',
                isActive
                  ? 'bg-accent text-bg-sidebar font-semibold'
                  : 'text-ink-dim hover:bg-white/5 hover:text-ink-bright font-medium'
              )
            }
          >
            {({ isActive }) => (
              <>
                <Icon
                  className={cn('h-4 w-4 shrink-0', isActive ? 'text-bg-sidebar' : 'text-ink-dim')}
                  strokeWidth={isActive ? 2.5 : 2}
                />
                <span>{label}</span>
                {badge > 0 && (
                  <span
                    className={cn(
                      'ml-auto flex h-5 min-w-[20px] items-center justify-center rounded-full px-1 text-[10px] font-bold',
                      isActive ? 'bg-bg-sidebar text-accent' : 'bg-accent text-bg-sidebar'
                    )}
                  >
                    {badge}
                  </span>
                )}
              </>
            )}
          </NavLink>
        ))}
      </nav>

      {/* Upgrade to Pro */}
      <div className="mx-3 mb-3 rounded-2xl bg-accent p-4">
        <Rocket className="h-5 w-5 text-bg-sidebar mb-2.5" />
        <p className="font-syne text-[13px] font-bold text-bg-sidebar leading-tight">
          Upgrade to Pro
        </p>
        <p className="text-[11px] text-bg-sidebar/60 mt-1 mb-3 leading-snug">
          Desbloquea todas las funciones
        </p>
        <button
          onClick={() => setShowProModal(true)}
          className="w-full rounded-xl bg-bg-sidebar py-2 text-xs font-bold text-accent hover:bg-bg-base transition-colors"
        >
          Upgrade Now
        </button>
      </div>

      {/* Logout */}
      <div className="border-t border-white/5 px-3 py-3">
        <button
          onClick={handleSignOut}
          className="flex w-full items-center gap-3 rounded-xl px-3.5 py-2.5 text-sm font-medium text-ink-dim hover:bg-white/5 hover:text-danger transition-colors"
        >
          <LogOut className="h-4 w-4 shrink-0" />
          <span>Cerrar sesión</span>
        </button>
      </div>
    </aside>
    {showProModal && <ProModal onClose={() => setShowProModal(false)} />}
    </>
  )
}
