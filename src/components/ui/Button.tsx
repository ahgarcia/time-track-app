import { Loader2 } from 'lucide-react'
import { cn } from '@/lib/utils'

type ButtonVariant = 'primary' | 'secondary' | 'danger' | 'ghost'
type ButtonSize = 'sm' | 'md' | 'lg'

interface ButtonProps extends React.ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: ButtonVariant
  size?: ButtonSize
  loading?: boolean
  leftIcon?: React.ReactNode
}

const VARIANT_CLASSES: Record<ButtonVariant, string> = {
  primary: 'bg-accent text-bg-base hover:bg-accent-dim shadow-accent',
  secondary:
    'border border-status-pause/30 bg-status-pause/10 text-status-pause hover:bg-status-pause/20',
  danger: 'border border-danger/20 bg-danger/10 text-danger hover:bg-danger/20',
  ghost:
    'border border-card-border bg-card text-on-canvas-mid hover:text-on-canvas hover:border-on-canvas/20',
}

const SIZE_CLASSES: Record<ButtonSize, string> = {
  sm: 'rounded-xl px-3 py-2 text-xs',
  md: 'rounded-xl px-4 py-2.5 text-sm',
  lg: 'rounded-xl px-6 py-3.5 text-sm',
}

export function Button({
  variant = 'primary',
  size = 'md',
  loading = false,
  leftIcon,
  children,
  className,
  disabled,
  ...props
}: ButtonProps) {
  return (
    <button
      {...props}
      disabled={disabled || loading}
      className={cn(
        'inline-flex items-center justify-center gap-2 font-semibold',
        'transition-all active:scale-[0.98]',
        'disabled:opacity-50 disabled:cursor-not-allowed',
        VARIANT_CLASSES[variant],
        SIZE_CLASSES[size],
        className
      )}
    >
      {loading ? <Loader2 className="h-4 w-4 animate-spin" /> : leftIcon}
      {children}
    </button>
  )
}
