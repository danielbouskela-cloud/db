'use client';

import * as React from 'react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import {
  LayoutDashboard,
  Users,
  Store,
  Package,
  ShoppingCart,
  Menu,
  X,
  LogOut,
} from 'lucide-react';
import { cn } from '@/lib/utils';
import { Button } from '@/components/ui/button';
import { Logo } from '@/components/ui/logo';

interface NavItem {
  href: string;
  label: string;
  icon: React.ReactNode;
}

const navItems: NavItem[] = [
  { href: '/mockups/oms', label: 'Dashboard', icon: <LayoutDashboard className="h-5 w-5" /> },
  { href: '/mockups/oms/pedidos', label: 'Pedidos', icon: <ShoppingCart className="h-5 w-5" /> },
  { href: '/mockups/oms/clientes', label: 'Clientes', icon: <Users className="h-5 w-5" /> },
  { href: '/mockups/oms/vendedores', label: 'Vendedores', icon: <Store className="h-5 w-5" /> },
  { href: '/mockups/oms/produtos', label: 'Produtos', icon: <Package className="h-5 w-5" /> },
];

interface OMSLayoutProps {
  children: React.ReactNode;
}

export function OMSLayout({ children }: OMSLayoutProps) {
  const pathname = usePathname();
  const [isSidebarOpen, setIsSidebarOpen] = React.useState(false);

  return (
    <div className="bg-background flex h-screen overflow-hidden">
      {/* Mobile sidebar backdrop */}
      {isSidebarOpen && (
        <div
          className="bg-foreground/20 fixed inset-0 z-40 lg:hidden"
          onClick={() => setIsSidebarOpen(false)}
          aria-hidden="true"
        />
      )}

      {/* Sidebar */}
      <aside
        className={cn(
          'bg-card border-border fixed inset-y-0 left-0 z-50 flex w-64 flex-col border-r transition-transform duration-200 lg:static lg:translate-x-0',
          isSidebarOpen ? 'translate-x-0' : '-translate-x-full'
        )}
      >
        {/* Logo */}
        <div className="border-border flex h-16 items-center justify-between border-b px-4">
          <Link href="/mockups/oms" className="flex items-center gap-2">
            <Logo type="Symbol" />
            <span className="text-foreground text-lg font-semibold">OMS</span>
          </Link>
          <Button
            variant="ghost"
            size="icon"
            className="lg:hidden"
            onClick={() => setIsSidebarOpen(false)}
            aria-label="Fechar menu"
          >
            <X className="h-5 w-5" />
          </Button>
        </div>

        {/* Navigation */}
        <nav className="flex-1 overflow-y-auto p-4">
          <ul className="space-y-1">
            {navItems.map((item) => {
              const isActive =
                pathname === item.href ||
                (item.href !== '/mockups/oms' && pathname.startsWith(item.href));

              return (
                <li key={item.href}>
                  <Link
                    href={item.href}
                    className={cn(
                      'flex items-center gap-3 rounded-lg px-3 py-2 text-sm font-medium transition-colors',
                      isActive
                        ? 'bg-btn-primary-bg text-btn-primary-text'
                        : 'text-muted-foreground hover:bg-muted hover:text-foreground'
                    )}
                    onClick={() => setIsSidebarOpen(false)}
                  >
                    {item.icon}
                    {item.label}
                  </Link>
                </li>
              );
            })}
          </ul>
        </nav>

        {/* User section */}
        <div className="border-border border-t p-4">
          <div className="flex items-center gap-3">
            <div className="bg-btn-primary-bg text-btn-primary-text flex h-9 w-9 items-center justify-center rounded-full text-sm font-medium">
              YM
            </div>
            <div className="flex-1 truncate">
              <p className="text-foreground truncate text-sm font-medium">Yan Mendes</p>
              <p className="text-muted-foreground truncate text-xs">yan@email.com</p>
            </div>
            <Button variant="ghost" size="icon" aria-label="Sair">
              <LogOut className="h-4 w-4" />
            </Button>
          </div>
        </div>
      </aside>

      {/* Main content */}
      <div className="flex flex-1 flex-col overflow-hidden">
        {/* Mobile header - just hamburger menu */}
        <header className="bg-card border-border flex h-14 items-center border-b px-4 lg:hidden">
          <Button
            variant="ghost"
            size="icon"
            onClick={() => setIsSidebarOpen(true)}
            aria-label="Abrir menu"
          >
            <Menu className="h-5 w-5" />
          </Button>
          <span className="text-foreground ml-3 text-lg font-semibold">OMS</span>
        </header>

        {/* Page content */}
        <main className="flex-1 overflow-y-auto">{children}</main>
      </div>
    </div>
  );
}
