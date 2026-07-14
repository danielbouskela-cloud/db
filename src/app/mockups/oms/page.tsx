import { ShoppingCart, Users, Store, Package, TrendingUp, Clock } from 'lucide-react';
import { Badge } from '@/components/ui/badge';
import {
  mockOrders,
  mockClients,
  mockSellers,
  mockProducts,
} from '@/components/features/oms/mock-data';
import { ORDER_STATUS_CONFIG } from '@/components/features/oms/types';
import Link from 'next/link';

function formatCurrency(value: number): string {
  return new Intl.NumberFormat('pt-BR', {
    style: 'currency',
    currency: 'BRL',
  }).format(value);
}

function formatDate(dateString: string): string {
  return new Intl.DateTimeFormat('pt-BR', {
    day: '2-digit',
    month: '2-digit',
    year: 'numeric',
  }).format(new Date(dateString));
}

export default function OMSDashboardPage() {
  // Calculate stats
  const totalOrders = mockOrders.length;
  const pendingOrders = mockOrders.filter(
    (o) => o.status === 'nao_iniciado' || o.status === 'em_andamento'
  ).length;
  const inDelivery = mockOrders.filter((o) => o.status === 'em_rota').length;
  const completedOrders = mockOrders.filter((o) => o.status === 'entregue').length;

  const recentOrders = mockOrders
    .slice()
    .sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime())
    .slice(0, 5);

  return (
    <div className="p-4 lg:p-6">
      {/* Header */}
      <div className="mb-6">
        <h1 className="text-foreground text-2xl font-bold">Dashboard</h1>
        <p className="text-muted-foreground text-sm">Visão geral da operação</p>
      </div>

      {/* KPI Cards */}
      <div className="mb-8 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <div className="bg-card border-border rounded-lg border p-4 shadow-sm">
          <div className="mb-2 flex items-center justify-between">
            <span className="text-muted-foreground text-sm font-medium">Total de Pedidos</span>
            <ShoppingCart className="text-muted-foreground h-5 w-5" />
          </div>
          <p className="text-foreground text-3xl font-bold">{totalOrders}</p>
          <p className="text-muted-foreground text-xs">No período</p>
        </div>

        <div className="bg-card border-border rounded-lg border p-4 shadow-sm">
          <div className="mb-2 flex items-center justify-between">
            <span className="text-muted-foreground text-sm font-medium">Pendentes</span>
            <Clock className="text-badge-caution-text h-5 w-5" />
          </div>
          <p className="text-badge-caution-text text-3xl font-bold">{pendingOrders}</p>
          <p className="text-muted-foreground text-xs">Aguardando ação</p>
        </div>

        <div className="bg-card border-border rounded-lg border p-4 shadow-sm">
          <div className="mb-2 flex items-center justify-between">
            <span className="text-muted-foreground text-sm font-medium">Em Rota</span>
            <TrendingUp className="text-badge-info-text h-5 w-5" />
          </div>
          <p className="text-badge-info-text text-3xl font-bold">{inDelivery}</p>
          <p className="text-muted-foreground text-xs">Entregas em andamento</p>
        </div>

        <div className="bg-card border-border rounded-lg border p-4 shadow-sm">
          <div className="mb-2 flex items-center justify-between">
            <span className="text-muted-foreground text-sm font-medium">Concluídos</span>
            <Package className="text-badge-success-text h-5 w-5" />
          </div>
          <p className="text-badge-success-text text-3xl font-bold">{completedOrders}</p>
          <p className="text-muted-foreground text-xs">Entregas finalizadas</p>
        </div>
      </div>

      {/* Stats Row */}
      <div className="mb-8 grid gap-4 sm:grid-cols-3">
        <div className="bg-card border-border rounded-lg border p-4 shadow-sm">
          <div className="mb-1 flex items-center gap-2">
            <Users className="text-muted-foreground h-4 w-4" />
            <span className="text-muted-foreground text-sm">Clientes Ativos</span>
          </div>
          <p className="text-foreground text-xl font-semibold">
            {mockClients.filter((c) => c.status === 'ativo').length}
          </p>
        </div>

        <div className="bg-card border-border rounded-lg border p-4 shadow-sm">
          <div className="mb-1 flex items-center gap-2">
            <Store className="text-muted-foreground h-4 w-4" />
            <span className="text-muted-foreground text-sm">Vendedores Ativos</span>
          </div>
          <p className="text-foreground text-xl font-semibold">
            {mockSellers.filter((s) => s.status === 'ativo').length}
          </p>
        </div>

        <div className="bg-card border-border rounded-lg border p-4 shadow-sm">
          <div className="mb-1 flex items-center gap-2">
            <Package className="text-muted-foreground h-4 w-4" />
            <span className="text-muted-foreground text-sm">Produtos Ativos</span>
          </div>
          <p className="text-foreground text-xl font-semibold">
            {mockProducts.filter((p) => p.status === 'ativo').length}
          </p>
        </div>
      </div>

      {/* Recent Orders */}
      <div className="bg-card border-border rounded-lg border shadow-sm">
        <div className="border-border flex items-center justify-between border-b p-4">
          <h2 className="text-foreground text-lg font-semibold">Pedidos Recentes</h2>
          <Link
            href="/mockups/oms/pedidos"
            className="text-btn-secondary-text text-sm font-medium hover:underline"
          >
            Ver todos
          </Link>
        </div>
        <div className="divide-border divide-y">
          {recentOrders.map((order) => {
            const statusConfig = ORDER_STATUS_CONFIG[order.status];
            return (
              <div key={order.id} className="flex items-center gap-4 p-4">
                <div className="flex-1">
                  <div className="flex items-center gap-2">
                    <span className="text-foreground font-medium">{order.id}</span>
                    <Badge variant={statusConfig.variant} strong={false}>
                      {statusConfig.label}
                    </Badge>
                  </div>
                  <p className="text-muted-foreground text-sm">
                    {order.cliente.nome} • {order.vendedor.nome}
                  </p>
                </div>
                <div className="text-right">
                  <p className="text-foreground font-medium">{formatCurrency(order.valor)}</p>
                  <p className="text-muted-foreground text-xs">{formatDate(order.createdAt)}</p>
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
}
