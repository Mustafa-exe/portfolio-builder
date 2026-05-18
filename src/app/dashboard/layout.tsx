'use client'

import { ReactNode, useEffect, useState } from 'react'
import Link from 'next/link'
import { useRouter, usePathname } from 'next/navigation'
import { signOut } from 'firebase/auth'
import { auth } from '@/lib/firebase/config'
import ThemeToggle from '@/components/theme-toggle'
import {
  Sparkles, LayoutDashboard, LayoutTemplate, Settings, Layers, PieChart,
  HelpCircle, LogOut, Menu, ChevronLeft
} from 'lucide-react'

export default function DashboardLayout({ children }: { children: ReactNode }) {
  const router = useRouter()
  const pathname = usePathname()
  const [collapsed, setCollapsed] = useState(false)
  const [mobileOpen, setMobileOpen] = useState(false)

  useEffect(() => {
    try {
      const saved = localStorage.getItem('dashboard_sidebar_collapsed')
      if (saved) setCollapsed(saved === '1')
    } catch {
      // Ignore localStorage access errors.
    }
  }, [])

  useEffect(() => {
    try {
      localStorage.setItem('dashboard_sidebar_collapsed', collapsed ? '1' : '0')
    } catch {
      // Ignore localStorage access errors.
    }
  }, [collapsed])

  const handleSignOut = async () => {
    if (auth) await signOut(auth)
    router.replace('/login')
  }

  const navItems = [
    { href: '/dashboard/overview', icon: LayoutTemplate, label: 'Overview' },
    { href: '/dashboard', icon: LayoutDashboard, label: 'Editor' },
    { href: '/dashboard/analytics', icon: PieChart, label: 'Analytics' },
    { href: '/dashboard/projects', icon: Layers, label: 'Projects' },
    { href: '/dashboard/settings', icon: Settings, label: 'Settings' },
  ]

  const isActive = (href: string) => pathname === href

  const NavContent = ({ isMobile = false }: { isMobile?: boolean }) => (
    <>
      {/* Logo */}
      <div className={`h-14 flex items-center border-b border-border shrink-0 ${collapsed && !isMobile ? 'justify-center px-2' : 'px-5'}`}>
        <Link href="/dashboard" onClick={() => isMobile && setMobileOpen(false)} className="flex items-center gap-2 min-w-0">
          <Sparkles className="w-5 h-5 text-primary shrink-0" />
          {(!collapsed || isMobile) && <span className="font-bold tracking-tight truncate">PortfolioBuilder</span>}
        </Link>
      </div>

      {/* Nav Items */}
      <div className="p-3 flex-1 overflow-y-auto">
        {(!collapsed || isMobile) && <div className="text-[10px] font-semibold text-muted-foreground uppercase tracking-wider mb-3 px-2">Menu</div>}
        <nav className="space-y-1">
          {navItems.map((item) => (
            <Link
              key={item.href} href={item.href}
              onClick={() => isMobile && setMobileOpen(false)}
              title={item.label}
              className={`flex items-center gap-3 px-3 py-2 rounded-lg transition-colors ${
                isActive(item.href) ? 'bg-primary/10 text-primary font-medium' : 'text-muted-foreground hover:bg-secondary/80 hover:text-foreground'
              } ${collapsed && !isMobile ? 'justify-center' : ''}`}
            >
              <item.icon className="w-4 h-4 shrink-0" />
              {(!collapsed || isMobile) && <span className="truncate">{item.label}</span>}
            </Link>
          ))}
        </nav>
      </div>

      {/* Bottom */}
      <div className="p-3 border-t border-border space-y-1 shrink-0">
        <Link href="/dashboard/help" onClick={() => isMobile && setMobileOpen(false)}
          className={`flex items-center gap-3 px-3 py-2 rounded-lg text-muted-foreground hover:bg-secondary/80 hover:text-foreground transition-colors ${collapsed && !isMobile ? 'justify-center' : ''}`}>
          <HelpCircle className="w-4 h-4 shrink-0" />
          {(!collapsed || isMobile) && <span>Help</span>}
        </Link>
        <button onClick={handleSignOut}
          className={`w-full flex items-center gap-3 px-3 py-2 rounded-lg text-destructive hover:bg-destructive/10 transition-colors ${collapsed && !isMobile ? 'justify-center' : ''}`}>
          <LogOut className="w-4 h-4 shrink-0" />
          {(!collapsed || isMobile) && <span>Sign Out</span>}
        </button>
      </div>
    </>
  )

  return (
    <div className="min-h-screen bg-background flex">
      {/* Desktop Sidebar */}
      <aside className={`border-r border-border bg-card/50 hidden md:flex flex-col transition-all duration-300 ${collapsed ? 'w-16' : 'w-56'}`}>
        <NavContent />
        {/* Collapse toggle */}
        <button onClick={() => setCollapsed(!collapsed)}
          className="h-10 flex items-center justify-center border-t border-border text-muted-foreground hover:text-foreground hover:bg-secondary/50 transition-colors">
          <ChevronLeft className={`w-4 h-4 transition-transform duration-300 ${collapsed ? 'rotate-180' : ''}`} />
        </button>
      </aside>

      {/* Mobile Overlay */}
      {mobileOpen && (
        <div className="fixed inset-0 z-50 md:hidden">
          <div className="absolute inset-0 bg-black/50 backdrop-blur-sm" onClick={() => setMobileOpen(false)} />
          <aside className="absolute left-0 top-0 bottom-0 w-64 bg-background border-r border-border flex flex-col shadow-2xl animate-fade-in">
            <NavContent isMobile />
          </aside>
        </div>
      )}

      {/* Main Content */}
      <main className="flex-1 flex flex-col min-w-0 h-screen overflow-hidden bg-secondary/10">
        <header className="h-14 flex items-center justify-between px-4 sm:px-6 border-b border-border bg-background/50 backdrop-blur-sm z-10 shrink-0">
          <div className="flex items-center gap-3">
            <button onClick={() => setMobileOpen(true)} className="md:hidden p-1.5 rounded-lg hover:bg-secondary transition-colors">
              <Menu className="w-5 h-5" />
            </button>
            <button
              onClick={() => setCollapsed((prev) => !prev)}
              className="hidden md:inline-flex p-1.5 rounded-lg hover:bg-secondary transition-colors"
              aria-label={collapsed ? 'Expand sidebar' : 'Collapse sidebar'}
              title={collapsed ? 'Expand sidebar' : 'Collapse sidebar'}
            >
              <ChevronLeft className={`w-4 h-4 transition-transform duration-300 ${collapsed ? 'rotate-180' : ''}`} />
            </button>
            <div className="flex items-center gap-2">
              <div className="w-2 h-2 rounded-full bg-green-500 animate-pulse" />
              <span className="text-sm text-muted-foreground hidden sm:inline">Drafting mode</span>
            </div>
          </div>
          <div className="flex items-center gap-2">
            <ThemeToggle />
          </div>
        </header>
        <div className="flex-1 overflow-hidden relative">{children}</div>
      </main>
    </div>
  )
}
