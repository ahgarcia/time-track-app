import { useState } from 'react'
import { Link, useNavigate, useLocation } from 'react-router-dom'
import { useForm } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { z } from 'zod'
import { Eye, EyeOff, Clock, ArrowRight, Loader2 } from 'lucide-react'
import { useAuth } from '@/contexts/AuthContext'
import { cn } from '@/lib/utils'

const schema = z.object({
  email: z.string().email('Email inválido'),
  password: z.string().min(1, 'Contraseña requerida'),
  remember: z.boolean().optional(),
})

type FormData = z.infer<typeof schema>

export default function Login() {
  const { signIn } = useAuth()
  const navigate = useNavigate()
  const location = useLocation()
  const [showPass, setShowPass] = useState(false)
  const [serverError, setServerError] = useState('')
  const from = (location.state as { from?: { pathname: string } })?.from?.pathname || '/'

  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting },
  } = useForm<FormData>({ resolver: zodResolver(schema) })

  const onSubmit = async (data: FormData) => {
    setServerError('')
    try {
      await signIn(data.email, data.password)
      navigate(from, { replace: true })
    } catch (err: unknown) {
      const msg = err instanceof Error ? err.message : 'Error desconocido'
      if (msg.includes('Invalid login credentials')) {
        setServerError('Email o contraseña incorrectos')
      } else if (msg.includes('Email not confirmed')) {
        setServerError('Por favor verifica tu email antes de iniciar sesión')
      } else {
        setServerError('Error al iniciar sesión. Intenta nuevamente.')
      }
    }
  }

  return (
    <div className="flex min-h-screen bg-bg-base">
      {/* Left panel — brand */}
      <div className="hidden lg:flex lg:w-1/2 flex-col justify-between bg-bg-sidebar p-12 border-r border-line relative overflow-hidden">
        {/* Grid texture */}
        <div
          className="absolute inset-0 opacity-[0.03]"
          style={{
            backgroundImage:
              'linear-gradient(rgba(187,255,51,1) 1px, transparent 1px), linear-gradient(90deg, rgba(187,255,51,1) 1px, transparent 1px)',
            backgroundSize: '48px 48px',
          }}
        />
        {/* Glow */}
        <div className="absolute bottom-0 left-0 h-96 w-96 rounded-full bg-accent/5 blur-3xl" />

        <div className="relative">
          <div className="flex items-center gap-3">
            <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-accent">
              <Clock className="h-5 w-5 text-bg-base" strokeWidth={2.5} />
            </div>
            <span className="font-syne text-2xl font-bold text-ink-bright">TimeTrack</span>
          </div>
        </div>

        <div className="relative space-y-6">
          <div className="space-y-2">
            <h2 className="font-syne text-5xl font-bold leading-tight text-ink-bright">
              Cada hora <br />
              <span className="text-accent">cuenta.</span>
            </h2>
            <p className="text-ink-mid max-w-xs">
              Registra, gestiona y analiza tu tiempo laboral con precisión absoluta.
            </p>
          </div>
          <div className="flex gap-6">
            {[
              { value: '99.9%', label: 'Precisión' },
              { value: '< 1s', label: 'Registro' },
              { value: '∞', label: 'Historial' },
            ].map(({ value, label }) => (
              <div key={label}>
                <p className="font-mono text-2xl font-bold text-accent">{value}</p>
                <p className="text-xs text-ink-dim">{label}</p>
              </div>
            ))}
          </div>
        </div>

        <p className="relative text-xs text-ink-faint">
          © 2024 TimeTrack. Control horario profesional.
        </p>
      </div>

      {/* Right panel — form */}
      <div className="flex flex-1 items-center justify-center p-8">
        <div className="w-full max-w-sm animate-slide-up">
          {/* Mobile brand */}
          <div className="lg:hidden flex items-center gap-2 mb-8">
            <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-accent">
              <Clock className="h-4 w-4 text-bg-base" strokeWidth={2.5} />
            </div>
            <span className="font-syne text-xl font-bold text-ink-bright">TimeTrack</span>
          </div>

          <div className="mb-8">
            <h1 className="font-syne text-2xl font-bold text-ink-bright">Bienvenido</h1>
            <p className="mt-1 text-sm text-ink-mid">Inicia sesión en tu cuenta</p>
          </div>

          <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
            {serverError && (
              <div className="rounded-xl border border-danger/30 bg-danger/10 px-4 py-3 text-sm text-danger animate-fade-in">
                {serverError}
              </div>
            )}

            <div className="space-y-1.5">
              <label className="text-xs font-medium text-ink-mid">Email</label>
              <input
                type="email"
                autoComplete="email"
                placeholder="tu@email.com"
                {...register('email')}
                className={cn(
                  'w-full rounded-xl border bg-bg-surface px-4 py-3 text-sm text-ink-bright',
                  'placeholder:text-ink-faint outline-none transition-all',
                  'focus:border-accent/60 focus:ring-2 focus:ring-accent/10',
                  errors.email ? 'border-danger/50' : 'border-line'
                )}
              />
              {errors.email && (
                <p className="text-xs text-danger">{errors.email.message}</p>
              )}
            </div>

            <div className="space-y-1.5">
              <label className="text-xs font-medium text-ink-mid">Contraseña</label>
              <div className="relative">
                <input
                  type={showPass ? 'text' : 'password'}
                  autoComplete="current-password"
                  placeholder="••••••••"
                  {...register('password')}
                  className={cn(
                    'w-full rounded-xl border bg-bg-surface px-4 py-3 pr-11 text-sm text-ink-bright',
                    'placeholder:text-ink-faint outline-none transition-all',
                    'focus:border-accent/60 focus:ring-2 focus:ring-accent/10',
                    errors.password ? 'border-danger/50' : 'border-line'
                  )}
                />
                <button
                  type="button"
                  onClick={() => setShowPass(!showPass)}
                  className="absolute right-3 top-1/2 -translate-y-1/2 text-ink-dim hover:text-ink-mid transition-colors"
                >
                  {showPass ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                </button>
              </div>
              {errors.password && (
                <p className="text-xs text-danger">{errors.password.message}</p>
              )}
            </div>

            <div className="flex items-center justify-between">
              <label className="flex items-center gap-2 cursor-pointer">
                <input
                  type="checkbox"
                  {...register('remember')}
                  className="h-4 w-4 rounded border-line bg-bg-surface accent-accent"
                />
                <span className="text-xs text-ink-mid">Recordarme</span>
              </label>
              <Link
                to="/forgot-password"
                className="text-xs text-accent hover:text-accent-dim transition-colors"
              >
                ¿Olvidaste tu contraseña?
              </Link>
            </div>

            <button
              type="submit"
              disabled={isSubmitting}
              className={cn(
                'flex w-full items-center justify-center gap-2 rounded-xl py-3 text-sm font-semibold',
                'bg-accent text-bg-base transition-all',
                'hover:bg-accent-dim active:scale-[0.98]',
                'disabled:opacity-50 disabled:cursor-not-allowed'
              )}
            >
              {isSubmitting ? (
                <Loader2 className="h-4 w-4 animate-spin" />
              ) : (
                <>
                  Iniciar sesión
                  <ArrowRight className="h-4 w-4" />
                </>
              )}
            </button>
          </form>

          <p className="mt-6 text-center text-sm text-ink-dim">
            ¿No tienes cuenta?{' '}
            <Link to="/register" className="text-accent hover:text-accent-dim transition-colors font-medium">
              Regístrate
            </Link>
          </p>
        </div>
      </div>
    </div>
  )
}
