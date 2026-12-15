import { CalendarCheck, CreditCard, LayoutDashboard, Scissors, UserRound, UsersRound, type LucideIcon } from 'lucide-react'

export type Role = 'customer' | 'admin'
export type NavItem = { href: string; label: string; icon: LucideIcon; exact?: boolean }
export type NavGroup = { label: string; items: NavItem[] }

export const dashboardNav: Record<Role, NavGroup[]> = {
  customer: [
    {
      label: 'My space',
      items: [
        { href: '/dashboard', label: 'Overview', icon: LayoutDashboard, exact: true },
        { href: '/dashboard/appointments', label: 'My Appointments', icon: CalendarCheck },
        { href: '/dashboard/profile', label: 'My Profile', icon: UserRound },
      ],
    },
  ],
  admin: [
    {
      label: 'Manage',
      items: [
        { href: '/admin', label: 'Overview', icon: LayoutDashboard, exact: true },
        { href: '/admin/services', label: 'Manage Services', icon: Scissors },
        { href: '/admin/appointments', label: 'Manage Appointments', icon: CalendarCheck },
        { href: '/admin/users', label: 'Manage Users', icon: UsersRound },
        { href: '/admin/transactions', label: 'Transactions', icon: CreditCard },
        { href: '/admin/profile', label: 'My Profile', icon: UserRound },
      ],
    },
  ],
}

export const homeFor = (role: Role) => (role === 'admin' ? '/admin' : '/dashboard')

export function isNavActive(item: NavItem, pathname: string) {
  return item.exact ? pathname === item.href : pathname === item.href || pathname.startsWith(`${item.href}/`)
}

export function getPageTitle(pathname: string, role: Role) {
  const items = dashboardNav[role].flatMap((g) => g.items)
  return items.find((item) => isNavActive(item, pathname))?.label ?? 'Dashboard'
}