'use client'

import Link from 'next/link'
import { usePathname } from 'next/navigation'
import { ArrowLeft } from 'lucide-react'
import { BrandLogo } from '@/components/dashboard/brand-logo'
import { isNavActive, type NavGroup, type NavItem } from '@/components/dashboard/nav-config'
import { cn } from '@/lib/utils'

type Props = { groups: NavGroup[]; collapsed?: boolean; onNavigate?: () => void }

export function SidebarContent({ groups, collapsed = false, onNavigate }: Props) {
  const pathname = usePathname()
  return (
    <div className="flex h-full flex-col">
      <div className={cn('flex h-16 shrink-0 items-center border-b border-sidebar-border', collapsed ? 'justify-center' : 'px-5')}>
        <Link href="/" onClick={onNavigate} aria-label="GlamSlot home" className="rounded-md">
          <BrandLogo variant={collapsed ? 'mark' : 'full'} />
        </Link>
      </div>
      <nav aria-label="Dashboard" className="flex flex-1 flex-col gap-6 overflow-y-auto px-3 py-5">
        {groups.map((group) => (
          <div key={group.label} className="flex flex-col gap-1">
            <p className={cn('px-3 pb-1 text-xs font-semibold tracking-wider text-muted-foreground uppercase', collapsed && 'sr-only')}>
              {group.label}
            </p>
            <ul className="flex flex-col gap-1">
              {group.items.map((item) => (
                <li key={item.href}>
                  <SidebarLink item={item} active={isNavActive(item, pathname)} collapsed={collapsed} onNavigate={onNavigate} />
                </li>
              ))}
            </ul>
          </div>
        ))}
      </nav>
      <div className="border-t border-sidebar-border p-3">
        <SidebarLink item={{ href: '/services', label: 'Back to website', icon: ArrowLeft }} active={false} collapsed={collapsed} onNavigate={onNavigate} />
      </div>
    </div>
  )
}

function SidebarLink({ item, active, collapsed, onNavigate }: { item: NavItem; active: boolean; collapsed: boolean; onNavigate?: () => void }) {
  const Icon = item.icon
  return (
    <Link
      href={item.href}
      onClick={onNavigate}
      title={collapsed ? item.label : undefined}
      aria-current={active ? 'page' : undefined}
      aria-label={collapsed ? item.label : undefined}
      className={cn(
        'flex h-10 items-center gap-3 rounded-lg text-sm font-medium transition-colors focus-visible:ring-2 focus-visible:ring-sidebar-ring focus-visible:outline-none',
        collapsed ? 'justify-center' : 'px-3',
        active
          ? 'bg-sidebar-primary text-sidebar-primary-foreground shadow-sm'
          : 'text-sidebar-foreground/80 hover:bg-sidebar-accent hover:text-sidebar-accent-foreground',
      )}
    >
      <Icon className="size-5 shrink-0" aria-hidden="true" />
      {!collapsed && <span className="truncate">{item.label}</span>}
    </Link>
  )
}