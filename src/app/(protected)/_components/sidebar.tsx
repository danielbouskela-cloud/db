'use client';

import * as React from 'react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import {
  LayoutDashboard,
  Package,
  Users,
  Store,
  ShoppingCart,
  Settings,
  ChevronLeft,
  ChevronRight,
  History,
  LogOut,
} from 'lucide-react';
import { cn } from '@/lib/utils';
import { Logo } from '@/components/ui/logo';
import { signOut } from '@/lib/actions/auth';
import type { AuthUser } from '@/lib/auth-utils';

const navigation = [
  { name: 'Dashboard', href: '/', icon: LayoutDashboard, exact: true },
  { name: 'Pedidos', href: '/pedidos', icon: ShoppingCart },
  { name: 'Clientes', href: '/clientes', icon: Users },
  { name: 'Vendedores', href: '/vendedores', icon: Store },
  { name: 'Produtos', href: '/produtos', icon: Package },
  { name: 'Usuários', href: '/usuarios', icon: Settings, adminOnly: true },
  { name: 'Auditoria', href: '/auditoria', icon: History },
];

interface SidebarProps {
  user: AuthUser;
}

export function Sidebar({ user }: SidebarProps) {
  const pathname = usePathname();
  const [collapsed, setCollapsed] = React.useState(false);
  const [isPending, startTransition] = React.useTransition();

  const isAdmin = user.role === 'admin';
  const filteredNav = navigation.filter((item) => !item.adminOnly || isAdmin);

  const handleSignOut = () => {
    startTransition(async () => {
      await signOut();
      window.location.href = '/login';
    });
  };

  return (
    <aside
      className={cn(
        'bg-card border-border flex flex-col border-r transition-all duration-200',
        collapsed ? 'w-16' : 'w-64'
      )}
    >
      {/* Logo */}
      <div className="border-border flex h-16 items-center justify-between border-b px-4">
        {!collapsed && <Logo className="h-8" />}
        <button
          onClick={() => setCollapsed(!collapsed)}
          className="hover:bg-muted text-muted-foreground cursor-pointer rounded-md p-2"
          aria-label={collapsed ? 'Expandir menu' : 'Recolher menu'}
        >
          {collapsed ? <ChevronRight className="h-4 w-4" /> : <ChevronLeft className="h-4 w-4" />}
        </button>
      </div>

      {/* Navigation */}
      <nav className="flex-1 space-y-1 p-3">
        {filteredNav.map((item) => {
          const isActive = item.exact
            ? pathname === item.href
            : pathname.startsWith(item.href) && item.href !== '/';

          return (
            <Link
              key={item.name}
              href={item.href}
              className={cn(
                'flex items-center gap-3 rounded-lg px-3 py-2.5 text-sm font-medium transition-colors',
                isActive
                  ? 'bg-btn-primary-bg text-btn-primary-text'
                  : 'text-muted-foreground hover:bg-muted hover:text-foreground'
              )}
              title={collapsed ? item.name : undefined}
            >
              <item.icon className="h-5 w-5 shrink-0" />
              {!collapsed && <span>{item.name}</span>}
            </Link>
          );
        })}
      </nav>

      {/* User section */}
      <div className="border-border border-t p-3">
        <div
          className={cn(
            'flex items-center gap-3 rounded-lg px-3 py-2.5',
            collapsed ? 'justify-center' : ''
          )}
        >
          <div className="bg-btn-primary-bg text-btn-primary-text flex h-8 w-8 shrink-0 items-center justify-center rounded-full text-sm font-semibold">
            {user.initials || user.email.slice(0, 2).toUpperCase()}
          </div>
          {!collapsed && (
            <div className="min-w-0 flex-1">
              <p className="text-foreground truncate text-sm font-medium">
                {user.displayName || user.email}
              </p>
              <p className="text-muted-foreground truncate text-xs">{user.email}</p>
            </div>
          )}
        </div>
        <button
          onClick={handleSignOut}
          disabled={isPending}
          className={cn(
            'text-muted-foreground hover:bg-muted hover:text-foreground flex w-full cursor-pointer items-center gap-3 rounded-lg px-3 py-2.5 text-sm font-medium transition-colors disabled:opacity-50',
            collapsed ? 'justify-center' : ''
          )}
        >
          <LogOut className="h-5 w-5 shrink-0" />
          {!collapsed && <span>{isPending ? 'Saindo...' : 'Sair'}</span>}
        </button>
      </div>
    </aside>
  );
}
