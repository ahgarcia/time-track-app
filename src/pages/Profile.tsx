import { useState } from 'react'
import { useForm } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { z } from 'zod'
import { User, Lock, Trash2, Loader2, CheckCircle2, Clock, Target } from 'lucide-react'
import { useAuth } from '@/contexts/AuthContext'
import { useToast } from '@/contexts/ToastContext'
import { ConfirmModal } from '@/components/ui/Modal'
import { cn } from '@/lib/utils'
import { format } from 'date-fns'
import { es } from 'date-fns/locale'

const profileSchema = z.object({
  fullName: z.string().min(2, 'Nombre debe tener al menos 2 caracteres'),
})
const goalSchema = z.object({
  dailyGoal: z.number().min(1, 'Mínimo 1 hora').max(24, 'Máximo 24 horas'),
})
const passwordSchema = z
  .object({
    newPassword: z.string().min(8, 'Mínimo 8 caracteres'),
    confirmPassword: z.string(),
  })
  .refine((d) => d.newPassword === d.confirmPassword, {
    message: 'Las contraseñas no coinciden',
    path: ['confirmPassword'],
  })

type ProfileForm = z.infer<typeof profileSchema>
type GoalForm = z.infer<typeof goalSchema>
type PasswordForm = z.infer<typeof passwordSchema>

function SectionCard({ icon, title, children }: { icon: React.ReactNode; title: string; children: React.ReactNode }) {
  return (
    <div className="rounded-2xl border border-card-border bg-card p-6 shadow-card">
      <div className="flex items-center gap-3 mb-5 pb-4 border-b border-card-border">
        <div className="flex h-8 w-8 items-center justify-center rounded-xl bg-on-canvas/8 text-on-canvas">
          {icon}
        </div>
        <h2 className="font-syne text-base font-bold text-on-canvas">{title}</h2>
      </div>
      {children}
    </div>
  )
}

function FormField({
  label,
  error,
  hint,
  children,
}: {
  label: string
  error?: string
  hint?: string
  children: React.ReactNode
}) {
  return (
    <div className="space-y-1.5">
      <label className="text-xs font-semibold text-on-canvas-mid">{label}</label>
      {children}
      {error && <p className="text-xs text-danger">{error}</p>}
      {hint && !error && <p className="text-xs text-on-canvas-dim">{hint}</p>}
    </div>
  )
}

const inputClass = cn(
  'w-full rounded-xl border border-card-border bg-canvas px-4 py-3 text-sm text-on-canvas',
  'outline-none transition-all',
  'focus:border-on-canvas/30 focus:ring-2 focus:ring-on-canvas/8',
  'placeholder:text-on-canvas-dim'
)

export default function Profile() {
  const { user, profile, updateProfile, updatePassword, deleteAccount, signOut } = useAuth()
  const { toast } = useToast()
  const [showDeleteConfirm, setShowDeleteConfirm] = useState(false)
  const [deletingAccount, setDeletingAccount] = useState(false)

  const profileForm = useForm<ProfileForm>({
    resolver: zodResolver(profileSchema),
    defaultValues: { fullName: profile?.full_name || '' },
  })
  const goalForm = useForm<GoalForm>({
    resolver: zodResolver(goalSchema),
    defaultValues: { dailyGoal: profile?.daily_hours_goal ?? 8 },
  })
  const passwordForm = useForm<PasswordForm>({ resolver: zodResolver(passwordSchema) })

  const handleProfileUpdate = async (data: ProfileForm) => {
    try {
      await updateProfile({ full_name: data.fullName })
      toast('Perfil actualizado correctamente', 'success')
    } catch {
      toast('Error al actualizar el perfil', 'error')
    }
  }

  const handleGoalUpdate = async (data: GoalForm) => {
    try {
      await updateProfile({ daily_hours_goal: data.dailyGoal })
      toast('Preferencias guardadas', 'success')
    } catch {
      toast('Error al guardar las preferencias', 'error')
    }
  }

  const handlePasswordUpdate = async (data: PasswordForm) => {
    try {
      await updatePassword(data.newPassword)
      toast('Contraseña actualizada correctamente', 'success')
      passwordForm.reset()
    } catch {
      toast('Error al actualizar la contraseña', 'error')
    }
  }

  const handleDeleteAccount = async () => {
    setDeletingAccount(true)
    try {
      await deleteAccount()
    } catch {
      try { await signOut() } catch {
        toast('Error al eliminar la cuenta', 'error')
      }
    } finally {
      setDeletingAccount(false)
      setShowDeleteConfirm(false)
    }
  }

  const initials = profile?.full_name
    ? profile.full_name.split(' ').map((n) => n[0]).join('').toUpperCase().slice(0, 2)
    : '??'

  return (
    <div className="space-y-5 max-w-2xl">
      <div>
        <h2 className="font-syne text-2xl font-bold text-on-canvas">Perfil</h2>
        <p className="text-sm text-on-canvas-mid">Gestiona tu información personal</p>
      </div>

      {/* Avatar card */}
      <div className="rounded-2xl border border-card-border bg-card p-5 shadow-card">
        <div className="flex items-center gap-4">
          <div className="flex h-16 w-16 shrink-0 items-center justify-center rounded-2xl bg-accent/15 border-2 border-accent/30 text-accent font-syne font-bold text-2xl">
            {initials}
          </div>
          <div>
            <h3 className="font-syne text-lg font-bold text-on-canvas">
              {profile?.full_name || 'Usuario'}
            </h3>
            <p className="text-sm text-on-canvas-mid">{user?.email}</p>
            {user?.created_at && (
              <p className="text-xs text-on-canvas-dim mt-0.5 flex items-center gap-1.5">
                <Clock className="h-3 w-3" />
                Miembro desde{' '}
                {format(new Date(user.created_at), "MMMM 'de' yyyy", { locale: es })}
              </p>
            )}
          </div>
        </div>
      </div>

      {/* Profile form */}
      <SectionCard icon={<User className="h-4 w-4" />} title="Información personal">
        <form onSubmit={profileForm.handleSubmit(handleProfileUpdate)} className="space-y-4">
          <FormField label="Nombre completo" error={profileForm.formState.errors.fullName?.message}>
            <input
              type="text"
              {...profileForm.register('fullName')}
              className={cn(inputClass, profileForm.formState.errors.fullName && 'border-danger/50')}
            />
          </FormField>
          <FormField label="Email" hint="El email no puede modificarse desde aquí">
            <input type="email" value={user?.email || ''} disabled
              className="w-full rounded-xl border border-card-border bg-canvas/50 px-4 py-3 text-sm text-on-canvas-dim cursor-not-allowed" />
          </FormField>
          <div className="flex justify-end">
            <button type="submit" disabled={profileForm.formState.isSubmitting}
              className="flex items-center gap-2 rounded-xl px-5 py-2.5 text-sm font-semibold bg-on-canvas text-canvas hover:bg-on-canvas/90 active:scale-[0.98] transition-all disabled:opacity-50">
              {profileForm.formState.isSubmitting
                ? <Loader2 className="h-4 w-4 animate-spin" />
                : <CheckCircle2 className="h-4 w-4" />}
              Guardar cambios
            </button>
          </div>
        </form>
      </SectionCard>

      {/* Work preferences */}
      <SectionCard icon={<Target className="h-4 w-4" />} title="Preferencias de trabajo">
        <form onSubmit={goalForm.handleSubmit(handleGoalUpdate)} className="space-y-4">
          <FormField
            label="Objetivo de horas diario"
            error={goalForm.formState.errors.dailyGoal?.message}
            hint="Horas que quieres trabajar cada día (aparece en el Dashboard)"
          >
            <input
              type="number"
              min={1}
              max={24}
              step={0.5}
              {...goalForm.register('dailyGoal', { valueAsNumber: true })}
              className={cn(inputClass, goalForm.formState.errors.dailyGoal && 'border-danger/50')}
            />
          </FormField>
          <div className="flex justify-end">
            <button
              type="submit"
              disabled={goalForm.formState.isSubmitting}
              className="flex items-center gap-2 rounded-xl px-5 py-2.5 text-sm font-semibold bg-on-canvas text-canvas hover:bg-on-canvas/90 active:scale-[0.98] transition-all disabled:opacity-50"
            >
              {goalForm.formState.isSubmitting
                ? <Loader2 className="h-4 w-4 animate-spin" />
                : <CheckCircle2 className="h-4 w-4" />}
              Guardar preferencias
            </button>
          </div>
        </form>
      </SectionCard>

      {/* Password form */}
      <SectionCard icon={<Lock className="h-4 w-4" />} title="Cambiar contraseña">
        <form onSubmit={passwordForm.handleSubmit(handlePasswordUpdate)} className="space-y-4">
          <FormField label="Nueva contraseña" error={passwordForm.formState.errors.newPassword?.message}>
            <input type="password" placeholder="Mínimo 8 caracteres" {...passwordForm.register('newPassword')}
              className={cn(inputClass, passwordForm.formState.errors.newPassword && 'border-danger/50')} />
          </FormField>
          <FormField label="Confirmar contraseña" error={passwordForm.formState.errors.confirmPassword?.message}>
            <input type="password" placeholder="Repite la contraseña" {...passwordForm.register('confirmPassword')}
              className={cn(inputClass, passwordForm.formState.errors.confirmPassword && 'border-danger/50')} />
          </FormField>
          <div className="flex justify-end">
            <button type="submit" disabled={passwordForm.formState.isSubmitting}
              className="flex items-center gap-2 rounded-xl px-5 py-2.5 text-sm font-semibold bg-on-canvas text-canvas hover:bg-on-canvas/90 active:scale-[0.98] transition-all disabled:opacity-50">
              {passwordForm.formState.isSubmitting
                ? <Loader2 className="h-4 w-4 animate-spin" />
                : <Lock className="h-4 w-4" />}
              Actualizar contraseña
            </button>
          </div>
        </form>
      </SectionCard>

      {/* Danger zone */}
      <div className="rounded-2xl border border-danger/20 bg-danger/5 p-5">
        <div className="flex items-center gap-3 mb-3">
          <div className="flex h-8 w-8 items-center justify-center rounded-xl bg-danger/15 text-danger">
            <Trash2 className="h-4 w-4" />
          </div>
          <h2 className="font-syne text-base font-bold text-danger">Zona peligrosa</h2>
        </div>
        <p className="text-sm text-on-canvas-mid mb-4">
          Al eliminar tu cuenta se borrarán permanentemente todos tus datos. Esta acción no se puede deshacer.
        </p>
        <button
          onClick={() => setShowDeleteConfirm(true)}
          className="flex items-center gap-2 rounded-xl border border-danger/30 px-4 py-2.5 text-sm font-semibold bg-danger/10 text-danger hover:bg-danger/20 active:scale-[0.98] transition-all"
        >
          <Trash2 className="h-4 w-4" />
          Eliminar cuenta
        </button>
      </div>

      <ConfirmModal
        open={showDeleteConfirm}
        onClose={() => setShowDeleteConfirm(false)}
        onConfirm={handleDeleteAccount}
        title="¿Eliminar cuenta?"
        description="Esta acción es irreversible. Se eliminarán todos tus datos incluyendo historial y reportes."
        confirmLabel="Sí, eliminar mi cuenta"
        variant="danger"
        isLoading={deletingAccount}
      />
    </div>
  )
}
