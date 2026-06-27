'use client'

import Link from 'next/link'
import { usePathname } from 'next/navigation'
import {
  Activity,
  BarChart3,
  Dumbbell,
  LayoutDashboard,
  Settings,
  UtensilsCrossed,
} from 'lucide-react'
import { cn } from '@/lib/utils'

const NAV = [
  { href: '/', label: 'Dashboard', sub: 'Aaj', icon: LayoutDashboard },
  { href: '/food', label: 'Food Log', sub: 'Khana', icon: UtensilsCrossed },
  { href: '/workout', label: 'Workout', sub: 'Exercise', icon: Dumbbell },
  { href: '/stats', label: 'Stats', sub: '7 Days', icon: BarChart3 },
  { href: '/goals', label: 'Goals', sub: 'Targets', icon: Settings },
]

export function AppShell({ children }: { children: React.ReactNode }) {
  const pathname = usePathname()

  return (
    <div className="mx-auto flex min-h-dvh w-full max-w-2xl flex-col">
      {/* Header */}
      <header className="sticky top-0 z-30 flex items-center gap-2 border-b border-border bg-background/85 px-4 py-3 backdrop-blur-md">
        <div className="flex size-9 items-center justify-center rounded-xl bg-primary text-primary-foreground">
          <Activity className="size-5" strokeWidth={2.5} />
        </div>
        <div className="leading-tight">
          <p className="text-base font-bold tracking-tight">FitTrack</p>
          <p className="text-xs text-muted-foreground">
            Calories &amp; Workout — Aaj ka hisaab
          </p>
        </div>
      </header>

      {/* Desktop top nav */}
      <nav className="hidden border-b border-border px-2 sm:flex">
        {NAV.map((item) => {
          const active =
            item.href === '/'
              ? pathname === '/'
              : pathname.startsWith(item.href)
          return (
            <Link
              key={item.href}
              href={item.href}
              className={cn(
                'flex items-center gap-2 border-b-2 px-4 py-3 text-sm font-medium transition-colors',
                active
                  ? 'border-primary text-primary'
                  : 'border-transparent text-muted-foreground hover:text-foreground',
              )}
            >
              <item.icon className="size-4" />
              {item.label}
            </Link>
          )
        })}
      </nav>

      {/* Main content */}
      <main className="flex-1 px-4 pb-28 pt-5 sm:pb-10">{children}</main>

      {/* Mobile bottom nav */}
      <nav className="fixed inset-x-0 bottom-0 z-30 mx-auto grid w-full max-w-2xl grid-cols-5 border-t border-border bg-background/90 backdrop-blur-md sm:hidden">
        {NAV.map((item) => {
          const active =
            item.href === '/'
              ? pathname === '/'
              : pathname.startsWith(item.href)
          return (
            <Link
              key={item.href}
              href={item.href}
              aria-current={active ? 'page' : undefined}
              className={cn(
                'flex flex-col items-center gap-1 py-2.5 text-[11px] font-medium transition-colors',
                active ? 'text-primary' : 'text-muted-foreground',
              )}
            >
              <item.icon
                className="size-5"
                strokeWidth={active ? 2.5 : 2}
                aria-hidden
              />
              {item.label}
            </Link>
          )
        })}
      </nav>
    </div>
  )
}
