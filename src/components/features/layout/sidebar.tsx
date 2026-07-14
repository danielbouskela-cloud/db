'use client';

import * as React from 'react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { Package, Users, Store, ShoppingCart, UserCog } from 'lucide-react';
import { cn } from '@/lib/utils';
import { Badge } from '@/components/ui/badge';
import { Logo } from '@/components/ui/logo';
import { UserMenu } from '@/components/features/auth';
import type { UserRole } from '@/types/users';

type EntityType = 'pedidos' | 'clientes' | 'vendedores' | 'produtos' | 'usuarios';

interface SidebarProps {
  user: {
    displayName: string | null;
    email: string;
    role: UserRole;
  };
}

export function Sidebar({ user }: SidebarProps) {
  const pathname = usePathname();

  const navItems: {
    id: EntityType;
    label: string;
    icon: React.ReactNode;
    href: string;
    adminOnly?: boolean;
  }[] = [
    {
      id: 'pedidos',
      label: 'Pedidos',
      icon: <ShoppingCart className="size-5" />,
      href: '/pedidos',
    },
    { id: 'clientes', label: 'Clientes', icon: <Users className="size-5" />, href: '/clientes' },
    {
      id: 'vendedores',
      label: 'Vendedores',
      icon: <Store className="size-5" />,
      href: '/vendedores',
    },
    { id: 'produtos', label: 'Produtos', icon: <Package className="size-5" />, href: '/produtos' },
    {
      id: 'usuarios',
      label: 'Usuários',
      icon: <UserCog className="size-5" />,
      href: '/usuarios',
      adminOnly: true,
    },
  ];

  // Filter out admin-only items for non-admins
  const visibleItems = navItems.filter((item) => !item.adminOnly || user.role === 'admin');

  const getActiveEntity = (): EntityType => {
    if (pathname.includes('/clientes')) return 'clientes';
    if (pathname.includes('/vendedores')) return 'vendedores';
    if (pathname.includes('/produtos')) return 'produtos';
    if (pathname.includes('/usuarios')) return 'usuarios';
    return 'pedidos';
  };

  const activeEntity = getActiveEntity();

  return (
    <aside className="border-border bg-card flex w-64 flex-col border-r">
      {/* Logo */}
      <div className="border-border flex h-16 items-center gap-3 border-b px-4">
        <Logo type="Symbol" className="size-8" />
        <span className="text-foreground text-lg font-semibold">OMS</span>
        <Badge variant="info" strong={false} className="ml-auto">
          Marketplace
        </Badge>
      </div>

      {/* Navigation */}
      <nav className="flex-1 p-4">
        <p className="text-muted-foreground mb-3 text-xs font-medium tracking-wider uppercase">
          Menu Principal
        </p>
        <ul className="space-y-1">
          {visibleItems.map((item) => (
            <li key={item.id}>
              <Link
                href={item.href}
                className={cn(
                  'flex w-full items-center gap-3 rounded-lg px-3 py-2.5 text-sm font-medium transition-colors',
                  activeEntity === item.id
                    ? 'bg-btn-primary-bg text-btn-primary-text'
                    : 'text-muted-foreground hover:bg-muted hover:text-foreground'
                )}
              >
                {item.icon}
                {item.label}
              </Link>
            </li>
          ))}
        </ul>
      </nav>

      {/* User Menu */}
      <div className="border-border border-t p-4">
        <UserMenu user={user} />
      </div>
    </aside>
  );
}
