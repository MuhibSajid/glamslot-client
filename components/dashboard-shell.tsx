'use client'

import Link from 'next/link'
import { usePathname } from 'next/navigation'
import { useState } from 'react'
import { LockKeyhole, ShieldAlert } from 'lucide-react'
import { BrandLogo } from '@/components/dashboard/brand-logo'
import { dashboardNav, getPageTitle, homeFor, type Role } from '@/components/dashboard/nav-config'
import { SidebarContent } from '@/components/dashboard/sidebar-content'
import { Topbar } from '@/components/dashboard/topbar'
import { Button } from '@/components/ui/button'
import { Sheet, SheetContent, SheetTitle } from '@/components/ui/sheet'
import { Skeleton } from '@/components/ui/skeleton'
import { signOut, useSession, type AppUser } from '@/lib/auth-client'
import { cn } from '@/lib/utils'

export function DashboardShell({ children }: { children: React.ReactNode }) {
  const pathname = usePathname()
  const { data, isPending } = useSession()
  const [collapsed, setCollapsed] = useState(false)
  const [mobileOpen, setMobileOpen] = useState(false)

  if (isPending) return <ShellSkeleton />
  const user = data?.user as AppUser | undefined
  if (!user) return <SignInGate />

  const role: Role = user.role === 'admin' ? 'admin' : 'customer'
  const groups = dashboardNav[role]
  // Customers may only use /dashboard/*, admins only /admin/* (the server also enforces roles)
  const allowed = role === 'admin' ? pathname.startsWith('/admin') : pathname.startsWith('/dashboard')

  return (
    <div className="flex min-h-dvh bg-background">
      <aside
        className={cn(
          'sticky top-0 hidden h-dvh shrink-0 border-r border-sidebar-border bg-sidebar transition-[width] duration-200 ease-out lg:block',
          collapsed ? 'w-20' : 'w-64',
        )}
      >
        <SidebarContent groups={groups} collapsed={collapsed} />
      </aside>

      <Sheet open={mobileOpen} onOpenChange={setMobileOpen}>
        <SheetContent side="left" className="w-72 gap-0 bg-sidebar p-0">
          <SheetTitle className="sr-only">Dashboard navigation</SheetTitle>
          <SidebarContent groups={groups} onNavigate={() => setMobileOpen(false)} />
        </SheetContent>
      </Sheet>

      <div className="flex min-w-0 flex-1 flex-col">
        <Topbar
          title={allowed ? getPageTitle(pathname, role) : 'Access denied'}
          user={user}
          collapsed={collapsed}
          onToggleCollapse={() => setCollapsed((c) => !c)}
          onOpenMobile={() => setMobileOpen(true)}
          onSignOut={() => signOut()}
        />
        <main className="flex-1 px-4 py-6 sm:px-6 lg:px-8 lg:py-8">
          <div className="mx-auto w-full max-w-6xl">{allowed ? children : <AccessDenied home={homeFor(role)} />}</div>
        </main>
      </div>
    </div>
  )
}

function ShellSkeleton() {
  return (
    <div className="flex min-h-dvh bg-background" aria-busy="true">
      <Skeleton className="hidden h-dvh w-64 rounded-none lg:block" />
      <div className="flex flex-1 flex-col gap-6 p-8">
        <Skeleton className="h-10 w-56" />
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {[0, 1, 2, 3].map((i) => (
            <Skeleton key={i} className="h-28 rounded-xl" />
          ))}
        </div>
        <Skeleton className="h-64 rounded-xl" />
      </div>
    </div>
  )
}

function SignInGate() {
  return (
    <main className="flex min-h-dvh items-center justify-center px-4 py-16">
      <div className="flex w-full max-w-md flex-col items-center gap-5 rounded-2xl bg-card p-8 text-center shadow-sm ring-1 ring-border">
        <BrandLogo />
        <span className="flex size-12 items-center justify-center rounded-full bg-secondary text-primary">
          <LockKeyhole className="size-5" aria-hidden="true" />
        </span>
        <div className="flex flex-col gap-2">
          <h1 className="font-heading text-2xl font-semibold text-foreground">Sign in to your dashboard</h1>
          <p className="text-sm leading-relaxed text-muted-foreground">
            Manage appointment requests, payments and your profile in one place.
          </p>
        </div>
        <Button nativeButton={false} render={<Link href="/signin" />} className="h-11 w-full">
          Sign In
        </Button>
      </div>
    </main>
  )
}

function AccessDenied({ home }: { home: string }) {
  return (
    <div className="flex flex-col items-center gap-4 rounded-2xl bg-card px-6 py-16 text-center ring-1 ring-border">
      <span className="flex size-12 items-center justify-center rounded-full bg-destructive/10 text-destructive">
        <ShieldAlert className="size-5" aria-hidden="true" />
      </span>
      <h2 className="font-heading text-xl font-semibold">You don&apos;t have access to this area</h2>
      <p className="max-w-sm text-sm leading-relaxed text-muted-foreground">This section is reserved for a different account role.</p>
      <Button nativeButton={false} render={<Link href={home} />} className="h-10 px-5">
        Go to my dashboard
      </Button>
    </div>
  )
}