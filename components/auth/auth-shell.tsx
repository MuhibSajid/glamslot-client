import Image from 'next/image'

export function AuthShell({
  title,
  description,
  children,
}: {
  title: string
  description: string
  children: React.ReactNode
}) {
  return (
    <div className="mx-auto grid max-w-7xl gap-0 px-4 py-10 sm:px-6 lg:grid-cols-2 lg:gap-12 lg:px-8 lg:py-14">
      <div className="flex flex-col justify-center">
        <div className="mx-auto flex w-full max-w-md flex-col gap-8 rounded-xl bg-card p-6 shadow-sm ring-1 ring-border sm:p-8">
          <div className="flex flex-col gap-2">
            <h1 className="text-3xl font-semibold text-foreground">{title}</h1>
            <p className="leading-relaxed text-muted-foreground">{description}</p>
          </div>
          {children}
        </div>
      </div>
      <div className="relative hidden min-h-160 overflow-hidden rounded-xl lg:block">
        <Image src="/images/auth.png" alt="Elegant GlamSlot salon interior" fill sizes="50vw" className="object-cover" />
        <div className="absolute inset-x-0 bottom-0 flex flex-col gap-2 bg-linear-to-t from-foreground/90 to-transparent p-10 pt-24 text-primary-foreground">
          <p className="font-heading text-2xl font-semibold text-balance">Book Your Glow, Pick Your Slot</p>
          <p className="max-w-sm leading-relaxed text-primary-foreground/80">
            Join thousands of clients who book their favourite stylists in seconds.
          </p>
        </div>
      </div>
    </div>
  )
}

export function GoogleButton({ onClick, label }: { onClick: () => void; label: string }) {
  return (
    <button
      type="button"
      onClick={onClick}
      className="flex h-11 w-full items-center justify-center gap-2.5 rounded-lg border border-input bg-card text-sm font-medium text-foreground transition-colors hover:bg-secondary focus-visible:ring-3 focus-visible:ring-ring/50 focus-visible:outline-none"
    >
      <svg viewBox="0 0 24 24" className="size-4" aria-hidden="true">
        <path fill="#4285F4" d="M22.6 12.2c0-.8-.1-1.5-.2-2.2H12v4.2h5.9a5 5 0 0 1-2.2 3.3v2.7h3.6c2.1-1.9 3.3-4.8 3.3-8Z" />
        <path fill="#34A853" d="M12 23c3 0 5.5-1 7.3-2.7l-3.6-2.8c-1 .7-2.2 1.1-3.7 1.1-2.9 0-5.3-1.9-6.2-4.5H2.1v2.8A11 11 0 0 0 12 23Z" />
        <path fill="#FBBC05" d="M5.8 14.1a6.6 6.6 0 0 1 0-4.2V7.1H2.1a11 11 0 0 0 0 9.8l3.7-2.8Z" />
        <path fill="#EA4335" d="M12 5.4c1.6 0 3.1.6 4.2 1.7l3.2-3.2A11 11 0 0 0 2.1 7.1l3.7 2.8C6.7 7.3 9.1 5.4 12 5.4Z" />
      </svg>
      {label}
    </button>
  )
}

export function OrDivider() {
  return (
    <div className="flex items-center gap-3 text-xs text-muted-foreground uppercase">
      <span className="h-px flex-1 bg-border" />
      or
      <span className="h-px flex-1 bg-border" />
    </div>
  )
}

export function FieldError({ id, message }: { id: string; message?: string }) {
  if (!message) return null
  return (
    <p id={id} className="text-sm text-destructive">
      {message}
    </p>
  )
}