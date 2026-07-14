import { Badge } from '@/components/ui/badge';
import { requireAuth } from '@/lib/auth-utils';
import Link from 'next/link';
import {
  ShoppingCart,
  Users,
  Store,
  Package,
  TrendingUp,
  Clock,
  CheckCircle,
  XCircle,
} from 'lucide-react';

// KPI data (placeholder until Orders milestone)
type Trend = 'up' | 'down' | 'neutral';

const kpis: Array<{
  label: string;
  value: string;
  change: string;
  trend: Trend;
  icon: React.ComponentType<{ className?: string }>;
}> = [
  {
    label: 'Pedidos Hoje',
    value: '—',
    change: 'Aguardando dados',
    trend: 'neutral',
    icon: ShoppingCart,
  },
  {
    label: 'Em Andamento',
    value: '—',
    change: 'Aguardando dados',
    trend: 'neutral',
    icon: Clock,
  },
  {
    label: 'Entregues (Mês)',
    value: '—',
    change: 'Aguardando dados',
    trend: 'neutral',
    icon: CheckCircle,
  },
  {
    label: 'Taxa de Cancelamento',
    value: '—',
    change: 'Aguardando dados',
    trend: 'neutral',
    icon: XCircle,
  },
];

const quickStats = [
  { label: 'Clientes Ativos', value: '—', icon: Users, href: '/oms/clients' },
  { label: 'Vendedores', value: '—', icon: Store, href: '/oms/sellers' },
  { label: 'Produtos', value: '—', icon: Package, href: '/oms/products' },
];

export default async function OMSDashboard() {
  const user = await requireAuth();

  return (
    <div className="p-6 lg:p-8">
      {/* Header */}
      <div className="mb-8">
        <h1 className="text-foreground text-2xl font-bold">
          Olá, {user.displayName.split(' ')[0]}!
        </h1>
        <p className="text-muted-foreground mt-1">Visão geral da operação do marketplace</p>
      </div>

      {/* KPI Cards */}
      <div className="mb-8 grid gap-4 md:grid-cols-2 lg:grid-cols-4">
        {kpis.map((kpi) => (
          <div key={kpi.label} className="bg-card border-border rounded-lg border p-6 shadow-sm">
            <div className="flex items-start justify-between">
              <div>
                <p className="text-muted-foreground text-sm font-medium">{kpi.label}</p>
                <p className="text-foreground mt-2 text-3xl font-bold">{kpi.value}</p>
              </div>
              <div className="bg-muted rounded-lg p-2">
                <kpi.icon className="text-muted-foreground h-5 w-5" />
              </div>
            </div>
            <div className="mt-4">
              <span
                className={
                  kpi.trend === 'up'
                    ? 'text-badge-success-text'
                    : kpi.trend === 'down'
                      ? 'text-badge-critical-text'
                      : 'text-muted-foreground'
                }
              >
                {kpi.change}
              </span>
              {kpi.trend === 'up' && (
                <TrendingUp className="text-badge-success-text ml-1 inline h-4 w-4" />
              )}
            </div>
          </div>
        ))}
      </div>

      <div className="grid gap-6 lg:grid-cols-3">
        {/* Recent Orders Placeholder */}
        <div className="bg-card border-border rounded-lg border shadow-sm lg:col-span-2">
          <div className="border-border flex items-center justify-between border-b p-4">
            <h2 className="text-foreground text-lg font-semibold">Pedidos Recentes</h2>
            <Link
              href="/oms/orders"
              className="text-btn-secondary-text text-sm font-medium hover:underline"
            >
              Ver todos
            </Link>
          </div>
          <div className="flex flex-col items-center justify-center p-12">
            <ShoppingCart className="text-muted-foreground/50 h-12 w-12" />
            <p className="text-muted-foreground mt-4 text-center">
              Os pedidos serão exibidos aqui após a implementação do módulo de pedidos.
            </p>
            <Badge variant="info" className="mt-4">
              Em desenvolvimento
            </Badge>
          </div>
        </div>

        {/* Quick Stats */}
        <div className="space-y-4">
          {quickStats.map((stat) => (
            <Link
              key={stat.label}
              href={stat.href}
              className="bg-card border-border hover:border-ring/50 flex items-center gap-4 rounded-lg border p-4 shadow-sm transition-colors"
            >
              <div className="bg-muted rounded-lg p-3">
                <stat.icon className="text-muted-foreground h-6 w-6" />
              </div>
              <div>
                <p className="text-muted-foreground text-sm">{stat.label}</p>
                <p className="text-foreground text-2xl font-bold">{stat.value}</p>
              </div>
            </Link>
          ))}
        </div>
      </div>
    </div>
  );
}
