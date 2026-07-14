'use client';

import * as React from 'react';
import Link from 'next/link';
import { usePathname, useRouter } from 'next/navigation';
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
import { signOut } from '@/actions/auth';
import type { AuthUser } from '@/lib/auth-utils';

interface NavItem {
  href: string;
  label: string;
  icon: React.ComponentType<{ className?: string }>;
  adminOnly?: boolean;
}

const navItems: NavItem[] = [
  { href: '/oms', label: 'Painel', icon: LayoutDashboard },
  { href: '/oms/orders', label: 'Pedidos', icon: ShoppingCart },
  { href: '/oms/clients', label: 'Clientes', icon: Users },
  { href: '/oms/sellers', label: 'Vendedores', icon: Store },
  { href: '/oms/products', label: 'Produtos', icon: Package },
  { href: '/oms/users', label: 'Usuários', icon: UserCog, adminOnly: true },
];

interface OMSSidebarProps {
  user: AuthUser;
}

export function OMSSidebar({ user }: OMSSidebarProps) {
  const pathname = usePathname();
  const router = useRouter();
  const [collapsed, setCollapsed] = React.useState(false);
  const [mobileOpen, setMobileOpen] = React.useState(false);
  const [isLoggingOut, setIsLoggingOut] = React.useState(false);

  // Filter nav items based on user role
  const filteredNavItems = navItems.filter(
    (item) => !item.adminOnly || user.role === 'admin'
  );

  // Get user initials
  const initials = user.displayName
    .split(' ')
    .map((n) => n[0])
    .join('')
    .toUpperCase()
    .slice(0, 2);

  const handleLogout = async () => {
    setIsLoggingOut(true);
    await signOut();
    router.push('/login');
    router.refresh();
  };

  return (
    <>
      {/* Mobile Header */}
      <div className="bg-background border-border fixed left-0 right-0 top-0 z-50 flex h-14 items-center justify-between border-b px-4 lg:hidden">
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
          className="bg-black/50 fixed inset-0 z-40 lg:hidden"
          onClick={() => setMobileOpen(false)}
          aria-hidden="true"
        />
      )}

      {/* Sidebar */}
      <aside
        className={cn(
          'bg-background border-border fixed left-0 top-0 z-40 h-screen flex-col border-r transition-all duration-300',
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
            {collapsed ? (
              <ChevronRight className="h-5 w-5" />
            ) : (
              <ChevronLeft className="h-5 w-5" />
            )}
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
          {filteredNavItems.map((item) => {
            const isActive =
              pathname === item.href ||
              (item.href !== '/oms' && pathname?.startsWith(item.href));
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
          <div
            className={cn('flex items-center gap-3', collapsed && 'lg:justify-center')}
          >
            <div className="bg-btn-primary-bg text-btn-primary-text flex h-9 w-9 shrink-0 items-center justify-center rounded-full text-sm font-semibold">
              {initials}
            </div>
            <div className={cn('flex-1 truncate', collapsed && 'lg:hidden')}>
              <p className="text-foreground truncate text-sm font-medium">
                {user.displayName}
              </p>
              <p className="text-muted-foreground truncate text-xs">{user.email}</p>
            </div>
            <button
              onClick={handleLogout}
              disabled={isLoggingOut}
              className={cn(
                'hover:bg-muted text-muted-foreground hover:text-foreground rounded-lg p-2 transition-colors disabled:opacity-50',
                collapsed && 'lg:hidden'
              )}
              aria-label="Sair"
            >
              <LogOut className="h-4 w-4" />
            </button>
          </div>
        </div>
      </aside>
    </>
  );
}

