import { useState } from 'react'
import { Link } from 'react-router-dom'
import { useForm } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { z } from 'zod'
import { Clock, ArrowRight, ArrowLeft, Loader2, CheckCircle2 } from 'lucide-react'
import { useAuth } from '@/contexts/AuthContext'
import { cn } from '@/lib/utils'

const schema = z.object({
  email: z.string().email('Email inválido'),
})
type FormData = z.infer<typeof schema>

export default function ForgotPassword() {
  const { resetPassword } = useAuth()
  const [sent, setSent] = useState(false)
  const [serverError, setServerError] = useState('')

  const {
    register,
    handleSubmit,
    getValues,
    formState: { errors, isSubmitting },
  } = useForm<FormData>({ resolver: zodResolver(schema) })

  const onSubmit = async (data: FormData) => {
    setServerError('')
    try {
      await resetPassword(data.email)
      setSent(true)
    } catch {
      setServerError('Error al enviar el email. Verifica que la dirección sea correcta.')
    }
  }

  return (
    <div className="flex min-h-screen items-center justify-center bg-bg-base p-8">
      <div className="w-full max-w-sm animate-slide-up">
        <div className="flex items-center gap-2.5 mb-8">
          <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-accent">
            <Clock className="h-4 w-4 text-bg-base" strokeWidth={2.5} />
          </div>
          <span className="font-syne text-xl font-bold text-ink-bright">KRONOS</span>
        </div>

        {sent ? (
          <div className="text-center space-y-4 animate-scale-in">
            <div className="flex h-14 w-14 items-center justify-center rounded-full bg-status-work/20 text-status-work mx-auto">
              <CheckCircle2 className="h-7 w-7" />
            </div>
            <div>
              <h2 className="font-syne text-xl font-bold text-ink-bright">
                Email enviado
              </h2>
              <p className="mt-2 text-sm text-ink-mid">
                Revisa tu bandeja de entrada en{' '}
                <strong className="text-ink-bright">{getValues('email')}</strong> para
                restablecer tu contraseña.
              </p>
            </div>
            <Link
              to="/login"
              className="flex items-center justify-center gap-2 rounded-xl border border-line px-4 py-2.5 text-sm font-medium text-ink-mid hover:bg-bg-surface hover:text-ink-bright transition-colors"
            >
              <ArrowLeft className="h-4 w-4" />
              Volver al login
            </Link>
          </div>
        ) : (
          <>
            <div className="mb-6">
              <h1 className="font-syne text-2xl font-bold text-ink-bright">
                Recuperar contraseña
              </h1>
              <p className="mt-1 text-sm text-ink-mid">
                Te enviaremos un enlace para restablecer tu contraseña.
              </p>
            </div>

            <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
              {serverError && (
                <div className="rounded-xl border border-danger/30 bg-danger/10 px-4 py-3 text-sm text-danger animate-fade-in">
                  {serverError}
                </div>
              )}

              <div className="space-y-1.5">
                <label className="text-xs font-medium text-ink-mid">
                  Tu email de registro
                </label>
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
                    Enviar instrucciones
                    <ArrowRight className="h-4 w-4" />
                  </>
                )}
              </button>
            </form>

            <Link
              to="/login"
              className="mt-6 flex items-center justify-center gap-1.5 text-sm text-ink-dim hover:text-ink-mid transition-colors"
            >
              <ArrowLeft className="h-3.5 w-3.5" />
              Volver al login
            </Link>
          </>
        )}
      </div>
    </div>
  )
}
