import { useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { useForm } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { z } from 'zod'
import { Eye, EyeOff, Clock, ArrowRight, Loader2, CheckCircle2 } from 'lucide-react'
import { useAuth } from '@/contexts/AuthContext'
import { cn } from '@/lib/utils'

const schema = z
  .object({
    fullName: z.string().min(2, 'Nombre debe tener al menos 2 caracteres'),
    email: z.string().email('Email inválido'),
    password: z.string().min(8, 'La contraseña debe tener al menos 8 caracteres'),
    confirmPassword: z.string(),
    terms: z.boolean().refine((v) => v, 'Debes aceptar los términos'),
  })
  .refine((d) => d.password === d.confirmPassword, {
    message: 'Las contraseñas no coinciden',
    path: ['confirmPassword'],
  })

type FormData = z.infer<typeof schema>

const passwordRules = [
  { label: 'Al menos 8 caracteres', test: (p: string) => p.length >= 8 },
  { label: 'Una letra mayúscula', test: (p: string) => /[A-Z]/.test(p) },
  { label: 'Un número', test: (p: string) => /[0-9]/.test(p) },
]

export default function Register() {
  const { signUp } = useAuth()
  const navigate = useNavigate()
  const [showPass, setShowPass] = useState(false)
  const [serverError, setServerError] = useState('')
  const [success, setSuccess] = useState(false)

  const {
    register,
    handleSubmit,
    watch,
    formState: { errors, isSubmitting },
  } = useForm<FormData>({ resolver: zodResolver(schema) })

  const password = watch('password', '')

  const onSubmit = async (data: FormData) => {
    setServerError('')
    try {
      await signUp(data.email, data.password, data.fullName)
      setSuccess(true)
      setTimeout(() => navigate('/'), 2000)
    } catch (err: unknown) {
      const msg = err instanceof Error ? err.message : 'Error'
      if (msg.includes('already registered')) {
        setServerError('Este email ya está registrado')
      } else {
        setServerError('Error al crear la cuenta. Intenta nuevamente.')
      }
    }
  }

  if (success) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-bg-base">
        <div className="text-center animate-scale-in space-y-4">
          <div className="flex h-16 w-16 items-center justify-center rounded-full bg-status-work/20 text-status-work mx-auto">
            <CheckCircle2 className="h-8 w-8" />
          </div>
          <h2 className="font-syne text-2xl font-bold text-ink-bright">
            ¡Cuenta creada!
          </h2>
          <p className="text-ink-mid text-sm">Redirigiendo al dashboard...</p>
        </div>
      </div>
    )
  }

  return (
    <div className="flex min-h-screen bg-bg-base">
      {/* Left panel */}
      <div className="hidden lg:flex lg:w-1/2 flex-col justify-between bg-bg-sidebar p-12 border-r border-line relative overflow-hidden">
        <div
          className="absolute inset-0 opacity-[0.03]"
          style={{
            backgroundImage:
              'linear-gradient(rgba(187,255,51,1) 1px, transparent 1px), linear-gradient(90deg, rgba(187,255,51,1) 1px, transparent 1px)',
            backgroundSize: '48px 48px',
          }}
        />
        <div className="absolute top-1/2 right-0 h-96 w-96 rounded-full bg-accent/5 blur-3xl -translate-y-1/2" />

        <div className="relative flex items-center gap-3">
          <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-accent">
            <Clock className="h-5 w-5 text-bg-base" strokeWidth={2.5} />
          </div>
          <span className="font-syne text-2xl font-bold text-ink-bright">KRONOS</span>
        </div>

        <div className="relative space-y-4">
          <h2 className="font-syne text-4xl font-bold leading-tight text-ink-bright">
            Tu tiempo, <br />
            tu <span className="text-accent">historia.</span>
          </h2>
          <p className="text-ink-mid max-w-xs text-sm">
            Únete a Kronos y empieza a entender cómo usas tu tiempo laboral. Datos reales, insights accionables.
          </p>
          <div className="flex flex-col gap-2 pt-2">
            {[
              'Registro de jornadas en un clic',
              'Historial completo e ilimitado',
              'Exportación de reportes en CSV',
            ].map((feat) => (
              <div key={feat} className="flex items-center gap-2 text-sm text-ink-mid">
                <div className="h-1.5 w-1.5 rounded-full bg-accent" />
                {feat}
              </div>
            ))}
          </div>
        </div>

        <p className="relative text-xs text-ink-faint">Gratis para siempre. Sin tarjeta.</p>
      </div>

      {/* Right panel — form */}
      <div className="flex flex-1 items-center justify-center p-8 overflow-auto">
        <div className="w-full max-w-sm animate-slide-up py-8">
          <div className="lg:hidden flex items-center gap-2 mb-8">
            <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-accent">
              <Clock className="h-4 w-4 text-bg-base" strokeWidth={2.5} />
            </div>
            <span className="font-syne text-xl font-bold text-ink-bright">KRONOS</span>
          </div>

          <div className="mb-6">
            <h1 className="font-syne text-2xl font-bold text-ink-bright">Crear cuenta</h1>
            <p className="mt-1 text-sm text-ink-mid">Comienza a controlar tu tiempo hoy</p>
          </div>

          <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
            {serverError && (
              <div className="rounded-xl border border-danger/30 bg-danger/10 px-4 py-3 text-sm text-danger animate-fade-in">
                {serverError}
              </div>
            )}

            {/* Name */}
            <div className="space-y-1.5">
              <label className="text-xs font-medium text-ink-mid">Nombre completo</label>
              <input
                type="text"
                placeholder="Juan García"
                {...register('fullName')}
                className={cn(
                  'w-full rounded-xl border bg-bg-surface px-4 py-3 text-sm text-ink-bright',
                  'placeholder:text-ink-faint outline-none transition-all',
                  'focus:border-accent/60 focus:ring-2 focus:ring-accent/10',
                  errors.fullName ? 'border-danger/50' : 'border-line'
                )}
              />
              {errors.fullName && (
                <p className="text-xs text-danger">{errors.fullName.message}</p>
              )}
            </div>

            {/* Email */}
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

            {/* Password */}
            <div className="space-y-1.5">
              <label className="text-xs font-medium text-ink-mid">Contraseña</label>
              <div className="relative">
                <input
                  type={showPass ? 'text' : 'password'}
                  autoComplete="new-password"
                  placeholder="Mínimo 8 caracteres"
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
              {password && (
                <div className="flex gap-2 pt-1">
                  {passwordRules.map((rule) => (
                    <div
                      key={rule.label}
                      className={cn(
                        'flex-1 h-1 rounded-full transition-colors',
                        rule.test(password) ? 'bg-status-work' : 'bg-line'
                      )}
                    />
                  ))}
                </div>
              )}
              {errors.password && (
                <p className="text-xs text-danger">{errors.password.message}</p>
              )}
            </div>

            {/* Confirm Password */}
            <div className="space-y-1.5">
              <label className="text-xs font-medium text-ink-mid">Confirmar contraseña</label>
              <input
                type={showPass ? 'text' : 'password'}
                autoComplete="new-password"
                placeholder="Repite la contraseña"
                {...register('confirmPassword')}
                className={cn(
                  'w-full rounded-xl border bg-bg-surface px-4 py-3 text-sm text-ink-bright',
                  'placeholder:text-ink-faint outline-none transition-all',
                  'focus:border-accent/60 focus:ring-2 focus:ring-accent/10',
                  errors.confirmPassword ? 'border-danger/50' : 'border-line'
                )}
              />
              {errors.confirmPassword && (
                <p className="text-xs text-danger">{errors.confirmPassword.message}</p>
              )}
            </div>

            {/* Terms */}
            <label className="flex items-start gap-2 cursor-pointer">
              <input
                type="checkbox"
                {...register('terms')}
                className="mt-0.5 h-4 w-4 rounded border-line bg-bg-surface accent-accent"
              />
              <span className="text-xs text-ink-mid">
                Acepto los términos de uso y la política de privacidad
              </span>
            </label>
            {errors.terms && (
              <p className="text-xs text-danger">{errors.terms.message}</p>
            )}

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
                  Crear cuenta
                  <ArrowRight className="h-4 w-4" />
                </>
              )}
            </button>
          </form>

          <p className="mt-6 text-center text-sm text-ink-dim">
            ¿Ya tienes cuenta?{' '}
            <Link to="/login" className="text-accent hover:text-accent-dim transition-colors font-medium">
              Inicia sesión
            </Link>
          </p>
        </div>
      </div>
    </div>
  )
}
