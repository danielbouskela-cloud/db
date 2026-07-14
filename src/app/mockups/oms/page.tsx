import { Badge } from '@/components/ui/badge';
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

// Mock KPI data
const kpis = [
  {
    label: 'Pedidos Hoje',
    value: '47',
    change: '+12%',
    trend: 'up',
    icon: ShoppingCart,
  },
  {
    label: 'Em Andamento',
    value: '18',
    change: '6 urgentes',
    trend: 'warning',
    icon: Clock,
  },
  {
    label: 'Entregues (Mês)',
    value: '342',
    change: '+8%',
    trend: 'up',
    icon: CheckCircle,
  },
  {
    label: 'Taxa de Cancelamento',
    value: '2,3%',
    change: '-0,5%',
    trend: 'down',
    icon: XCircle,
  },
];

const quickStats = [
  { label: 'Clientes Ativos', value: '1.247', icon: Users },
  { label: 'Vendedores', value: '89', icon: Store },
  { label: 'Produtos', value: '3.456', icon: Package },
];

// Mock recent orders
const recentOrders = [
  {
    id: 'PED-2847',
    client: 'Restaurante Sabor & Arte',
    seller: 'Distribuidora ABC',
    status: 'Em rota',
    value: 'R$ 2.450,00',
    date: 'Hoje, 14:32',
  },
  {
    id: 'PED-2846',
    client: 'Padaria Central',
    seller: 'Fornecedor XYZ',
    status: 'Confirmado',
    value: 'R$ 890,50',
    date: 'Hoje, 13:15',
  },
  {
    id: 'PED-2845',
    client: 'Bar do João',
    seller: 'Bebidas Premium',
    status: 'Entregue',
    value: 'R$ 1.200,00',
    date: 'Hoje, 11:45',
  },
  {
    id: 'PED-2844',
    client: 'Lanchonete Express',
    seller: 'Distribuidora ABC',
    status: 'Cancelado',
    value: 'R$ 567,00',
    date: 'Hoje, 10:20',
  },
];

const statusVariants: Record<string, 'info' | 'caution' | 'success' | 'critical'> = {
  'Em rota': 'info',
  Confirmado: 'caution',
  Entregue: 'success',
  Cancelado: 'critical',
};

export default function OMSDashboard() {
  return (
    <div className="p-6 lg:p-8">
      {/* Header */}
      <div className="mb-8">
        <h1 className="text-foreground text-2xl font-bold">Painel</h1>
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
                      ? 'text-badge-success-text'
                      : 'text-badge-warning-text'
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
        {/* Recent Orders */}
        <div className="bg-card border-border rounded-lg border shadow-sm lg:col-span-2">
          <div className="border-border flex items-center justify-between border-b p-4">
            <h2 className="text-foreground text-lg font-semibold">Pedidos Recentes</h2>
            <a
              href="/mockups/oms/orders"
              className="text-btn-secondary-text text-sm font-medium hover:underline"
            >
              Ver todos
            </a>
          </div>
          <div className="divide-border divide-y">
            {recentOrders.map((order) => (
              <div key={order.id} className="flex items-center justify-between p-4">
                <div className="flex items-center gap-4">
                  <div>
                    <p className="text-foreground font-medium">{order.id}</p>
                    <p className="text-muted-foreground text-sm">{order.client}</p>
                  </div>
                </div>
                <div className="text-right">
                  <Badge variant={statusVariants[order.status]} strong={false}>
                    {order.status}
                  </Badge>
                  <p className="text-muted-foreground mt-1 text-sm">{order.value}</p>
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Quick Stats */}
        <div className="space-y-4">
          {quickStats.map((stat) => (
            <div
              key={stat.label}
              className="bg-card border-border flex items-center gap-4 rounded-lg border p-4 shadow-sm"
            >
              <div className="bg-muted rounded-lg p-3">
                <stat.icon className="text-muted-foreground h-6 w-6" />
              </div>
              <div>
                <p className="text-muted-foreground text-sm">{stat.label}</p>
                <p className="text-foreground text-2xl font-bold">{stat.value}</p>
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
