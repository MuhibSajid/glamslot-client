'use client'

import { useRouter } from 'next/navigation'
import { CalendarCheck, ChevronDown, Globe, LogOut, Menu, PanelLeftClose, PanelLeftOpen, UserRound } from 'lucide-react'
import { toast } from 'sonner'
import { ThemeToggle } from '@/components/theme-toggle'
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar'
import { Button } from '@/components/ui/button'
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuGroup,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu'
import type { AppUser } from '@/lib/auth-client'

const getInitials = (name = '') =>
  name.split(' ').filter(Boolean).slice(0, 2).map((p) => p[0]?.toUpperCase()).join('') || 'U'

type TopbarProps = {
  title: string
  user: AppUser
  collapsed: boolean
  onToggleCollapse: () => void
  onOpenMobile: () => void
  onSignOut: () => Promise<unknown> | void
}

export function Topbar({ title, user, collapsed, onToggleCollapse, onOpenMobile, onSignOut }: TopbarProps) {
  const router = useRouter()
  const base = user.role === 'admin' ? '/admin' : '/dashboard'

  const handleLogout = async () => {
    await onSignOut()
    toast.success('You have been logged out')
    router.push('/')
  }

  return (
    <header className="sticky top-0 z-30 flex h-16 shrink-0 items-center gap-3 border-b border-border bg-card/90 px-4 backdrop-blur-md sm:px-6 lg:px-8">
      <Button variant="ghost" size="icon" className="lg:hidden" onClick={onOpenMobile} aria-label="Open navigation">
        <Menu className="size-5" aria-hidden="true" />
      </Button>
      <Button
        variant="ghost"
        size="icon"
        className="hidden lg:inline-flex"
        onClick={onToggleCollapse}
        aria-label={collapsed ? 'Expand sidebar' : 'Collapse sidebar'}
        aria-expanded={!collapsed}
      >
        {collapsed ? <PanelLeftOpen className="size-5" aria-hidden="true" /> : <PanelLeftClose className="size-5" aria-hidden="true" />}
      </Button>

      <h1 className="min-w-0 flex-1 truncate font-heading text-lg font-semibold text-foreground sm:text-xl">{title}</h1>

      <ThemeToggle />

      <DropdownMenu>
        <DropdownMenuTrigger
          render={
            <Button variant="ghost" className="h-10 gap-2 rounded-full pr-2 pl-1 sm:pr-3" aria-label="Open profile menu">
              <Avatar className="size-8">
                {user.image && <AvatarImage src={user.image} alt="" />}
                <AvatarFallback className="bg-accent text-xs text-accent-foreground">{getInitials(user.name)}</AvatarFallback>
              </Avatar>
              <span className="hidden max-w-32 truncate text-sm font-medium sm:block">{user.name}</span>
              <ChevronDown className="size-4 text-muted-foreground" aria-hidden="true" />
            </Button>
          }
        />
        <DropdownMenuContent align="end" className="w-60">
          <DropdownMenuGroup>
            <DropdownMenuLabel>
              <span className="block text-sm font-medium text-foreground">{user.name}</span>
              <span className="block truncate text-xs font-normal text-muted-foreground">{user.email}</span>
              <span className="mt-1.5 inline-flex rounded-full bg-secondary px-2 py-0.5 text-xs font-medium text-primary capitalize">
                {user.role}
              </span>
            </DropdownMenuLabel>
          </DropdownMenuGroup>
          <DropdownMenuSeparator />
          <DropdownMenuGroup>
            <DropdownMenuItem onClick={() => router.push(`${base}/profile`)}>
              <UserRound aria-hidden="true" />
              My Profile
            </DropdownMenuItem>
            {user.role === 'customer' && (
              <DropdownMenuItem onClick={() => router.push(`${base}/appointments`)}>
                <CalendarCheck aria-hidden="true" />
                My Appointments
              </DropdownMenuItem>
            )}
            <DropdownMenuItem onClick={() => router.push('/')}>
              <Globe aria-hidden="true" />
              Visit website
            </DropdownMenuItem>
          </DropdownMenuGroup>
          <DropdownMenuSeparator />
          <DropdownMenuItem variant="destructive" onClick={handleLogout}>
            <LogOut aria-hidden="true" />
            Logout
          </DropdownMenuItem>
        </DropdownMenuContent>
      </DropdownMenu>
    </header>
  )
}