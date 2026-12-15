import { cn } from '@/lib/utils'

export type BadgeStatus = 'pending' | 'confirmed' | 'cancelled' | 'paid' | 'unpaid'

const styles: Record<BadgeStatus, { label: string; className: string; dot: string }> = {
  pending: { label: 'Pending', className: 'bg-warning-foreground text-warning', dot: 'bg-warning' },
  confirmed: { label: 'Confirmed', className: 'bg-success-foreground text-success', dot: 'bg-success' },
  cancelled: { label: 'Cancelled', className: 'bg-destructive/10 text-destructive', dot: 'bg-destructive' },
  paid: { label: 'Paid', className: 'bg-success-foreground text-success', dot: 'bg-success' },
  unpaid: { label: 'Unpaid', className: 'bg-muted text-muted-foreground', dot: 'bg-muted-foreground' },
}

export function StatusBadge({ status, className }: { status: BadgeStatus; className?: string }) {
  const s = styles[status]
  return (
    <span
      className={cn(
        'inline-flex items-center gap-1.5 rounded-full px-2.5 py-0.5 text-xs font-medium',
        s.className,
        className,
      )}
    >
      <span aria-hidden="true" className={cn('size-1.5 rounded-full', s.dot)} />
      {s.label}
    </span>
  )
}