'use client';

import * as React from 'react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import {
  LayoutDashboard,
  ShoppingCart,
  Users,
  Store,
  Package,
  UserCog,
  LogOut,
  ChevronLeft,
  ChevronRight,
  Menu,
  X,
} from 'lucide-react';
import { Logo } from '@/components/ui/logo';
import { cn } from '@/lib/utils';

const navItems = [
  { href: '/mockups/oms', label: 'Painel', icon: LayoutDashboard },
  { href: '/mockups/oms/orders', label: 'Pedidos', icon: ShoppingCart },
  { href: '/mockups/oms/clients', label: 'Clientes', icon: Users },
  { href: '/mockups/oms/sellers', label: 'Vendedores', icon: Store },
  { href: '/mockups/oms/products', label: 'Produtos', icon: Package },
  { href: '/mockups/oms/users', label: 'Usuários', icon: UserCog },
];

export default function OMSLayout({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();
  const [collapsed, setCollapsed] = React.useState(false);
  const [mobileOpen, setMobileOpen] = React.useState(false);

  return (
    <div className="bg-muted/30 flex min-h-screen">
      {/* Mobile Header */}
      <div className="bg-background border-border fixed top-0 right-0 left-0 z-50 flex h-14 items-center justify-between border-b px-4 lg:hidden">
        <Logo className="h-7" />
        <button
          onClick={() => setMobileOpen(!mobileOpen)}
          className="hover:bg-muted text-foreground rounded-lg p-2 transition-colors"
          aria-label={mobileOpen ? 'Fechar menu' : 'Abrir menu'}
        >
          {mobileOpen ? <X className="h-6 w-6" /> : <Menu className="h-6 w-6" />}
        </button>
      </div>

      {/* Mobile Overlay */}
      {mobileOpen && (
        <div
          className="fixed inset-0 z-40 bg-black/50 lg:hidden"
          onClick={() => setMobileOpen(false)}
          aria-hidden="true"
        />
      )}

      {/* Sidebar */}
      <aside
        className={cn(
          'bg-background border-border fixed top-0 left-0 z-40 h-screen flex-col border-r transition-all duration-300',
          // Desktop - always visible
          'hidden lg:flex',
          collapsed ? 'lg:w-16' : 'lg:w-64',
          // Mobile - slide in/out
          mobileOpen && '!flex w-72'
        )}
      >
        {/* Logo - Desktop only */}
        <div className="border-border hidden h-16 items-center justify-between border-b px-4 lg:flex">
          {!collapsed && <Logo className="h-8" />}
          <button
            onClick={() => setCollapsed(!collapsed)}
            className="hover:bg-muted text-muted-foreground hover:text-foreground rounded-lg p-2 transition-colors"
            aria-label={collapsed ? 'Expandir menu' : 'Recolher menu'}
          >
            {collapsed ? <ChevronRight className="h-5 w-5" /> : <ChevronLeft className="h-5 w-5" />}
          </button>
        </div>

        {/* Mobile Header */}
        <div className="border-border flex h-14 items-center justify-between border-b px-4 lg:hidden">
          <Logo className="h-7" />
          <button
            onClick={() => setMobileOpen(false)}
            className="hover:bg-muted text-muted-foreground hover:text-foreground rounded-lg p-2 transition-colors"
            aria-label="Fechar menu"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        {/* Navigation */}
        <nav className="flex-1 space-y-1 p-3">
          {navItems.map((item) => {
            const isActive =
              pathname === item.href ||
              (item.href !== '/mockups/oms' && pathname?.startsWith(item.href));
            return (
              <Link
                key={item.href}
                href={item.href}
                onClick={() => setMobileOpen(false)}
                className={cn(
                  'flex items-center gap-3 rounded-lg px-3 py-2.5 text-sm font-medium transition-colors',
                  isActive
                    ? 'bg-btn-primary-bg text-btn-primary-text'
                    : 'text-muted-foreground hover:bg-muted hover:text-foreground',
                  collapsed && 'lg:justify-center lg:px-2'
                )}
              >
                <item.icon className="h-5 w-5 shrink-0" />
                <span className={cn(collapsed && 'lg:hidden')}>{item.label}</span>
              </Link>
            );
          })}
        </nav>

        {/* User Info */}
        <div className="border-border border-t p-3">
          <div className={cn('flex items-center gap-3', collapsed && 'lg:justify-center')}>
            <div className="bg-btn-primary-bg text-btn-primary-text flex h-9 w-9 shrink-0 items-center justify-center rounded-full text-sm font-semibold">
              YM
            </div>
            <div className={cn('flex-1 truncate', collapsed && 'lg:hidden')}>
              <p className="text-foreground truncate text-sm font-medium">Yan Mendes</p>
              <p className="text-muted-foreground truncate text-xs">admin@cayena.com</p>
            </div>
            <button
              className={cn(
                'hover:bg-muted text-muted-foreground hover:text-foreground rounded-lg p-2 transition-colors',
                collapsed && 'lg:hidden'
              )}
              aria-label="Sair"
            >
              <LogOut className="h-4 w-4" />
            </button>
          </div>
        </div>
      </aside>

      {/* Main Content */}
      <main
        className={cn(
          'flex-1 pt-14 transition-all duration-300 lg:pt-0',
          collapsed ? 'lg:ml-16' : 'lg:ml-64'
        )}
      >
        {children}
      </main>
    </div>
  );
}
