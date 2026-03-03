import { cn } from '@/lib/utils'

interface CardProps {
  children?: React.ReactNode
  /** 'light' = white card on canvas | 'dark' = dark card for charts */
  variant?: 'light' | 'dark'
  className?: string
}

export function Card({ children, variant = 'light', className }: CardProps) {
  return (
    <div
      className={cn(
        'rounded-2xl p-5 shadow-card',
        variant === 'light' && 'bg-card border border-card-border',
        variant === 'dark' && 'bg-bg-surface border border-line',
        className
      )}
    >
      {children}
    </div>
  )
}
