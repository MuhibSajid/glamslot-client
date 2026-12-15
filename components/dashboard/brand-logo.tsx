import Image from 'next/image'
import { cn } from '@/lib/utils'

// Uses /public/images/logo.jpg (the cropped logo). "mark" shows only the round G icon.
export function BrandLogo({ variant = 'full', className }: { variant?: 'full' | 'mark'; className?: string }) {
  return (
    <span
      className={cn(
        'relative block shrink-0 overflow-hidden rounded-[10px] bg-white',
        variant === 'mark' ? 'size-10' : 'h-11 w-32',
        className,
      )}
    >
      <Image
        src="/images/logo.jpg"
        alt="GlamSlot"
        width={320}
        height={113}
        priority
        className={cn('h-full max-w-none', variant === 'mark' ? 'w-auto object-cover object-left' : 'w-full object-contain')}
      />
    </span>
  )
}