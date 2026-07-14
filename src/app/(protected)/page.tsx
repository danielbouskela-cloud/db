import { createClient } from '@/lib/supabase/server';
import { requireAuth } from '@/lib/auth-utils';
import Link from 'next/link';
import {
  ShoppingCart,
  Users,
  Store,
  Package,
  Clock,
  Truck,
  CheckCircle,
  AlertCircle,
} from 'lucide-react';
import { Badge } from '@/components/ui/badge';

const ORDER_STATUS_CONFIG = {
  not_started: { label: 'Não iniciado', variant: 'default' as const },
  in_progress: { label: 'Em andamento', variant: 'info' as const },
  confirmed_by_seller: { label: 'Confirmado', variant: 'caution' as const },
  in_delivery: { label: 'Em rota', variant: 'warning' as const },
  delivered: { label: 'Entregue', variant: 'success' as const },
  canceled: { label: 'Cancelado', variant: 'critical' as const },
};

function formatCurrency(value: number): string {
  return new Intl.NumberFormat('pt-BR', {
    style: 'currency',
    currency: 'BRL',
  }).format(value);
}

export default async function DashboardPage() {
  const user = await requireAuth();
  const supabase = await createClient();

  // Fetch dashboard stats
  const [
    { count: totalOrders },
    { count: pendingOrders },
    { count: inTransitOrders },
    { count: deliveredOrders },
    { count: clientsCount },
    { count: sellersCount },
    { count: productsCount },
    { data: recentOrders },
  ] = await Promise.all([
    supabase.from('orders').select('*', { count: 'exact', head: true }),
    supabase
      .from('orders')
      .select('*', { count: 'exact', head: true })
      .in('status', ['not_started', 'in_progress']),
    supabase
      .from('orders')
      .select('*', { count: 'exact', head: true })
      .in('status', ['confirmed_by_seller', 'in_delivery']),
    supabase.from('orders').select('*', { count: 'exact', head: true }).eq('status', 'delivered'),
    supabase.from('clients').select('*', { count: 'exact', head: true }),
    supabase.from('sellers').select('*', { count: 'exact', head: true }),
    supabase.from('products').select('*', { count: 'exact', head: true }),
    supabase
      .from('orders')
      .select(
        `
        *,
        client:clients(name),
        seller:sellers(name),
        analyst:user_profiles(display_name, initials)
      `
      )
      .order('created_at', { ascending: false })
      .limit(5),
  ]);

  const stats = [
    {
      label: 'Total de Pedidos',
      value: totalOrders || 0,
      icon: ShoppingCart,
      color: 'bg-btn-primary-bg/10 text-btn-primary-bg',
    },
    {
      label: 'Pendentes',
      value: pendingOrders || 0,
      icon: Clock,
      color: 'bg-badge-info-bg text-badge-info-solid-bg',
    },
    {
      label: 'Em Transporte',
      value: inTransitOrders || 0,
      icon: Truck,
      color: 'bg-badge-warning-bg text-badge-warning-solid-bg',
    },
    {
      label: 'Entregues',
      value: deliveredOrders || 0,
      icon: CheckCircle,
      color: 'bg-badge-success-bg text-badge-success-solid-bg',
    },
  ];

  const quickLinks = [
    { label: 'Clientes', href: '/clientes', count: clientsCount || 0, icon: Users },
    { label: 'Vendedores', href: '/vendedores', count: sellersCount || 0, icon: Store },
    { label: 'Produtos', href: '/produtos', count: productsCount || 0, icon: Package },
  ];

  return (
    <div className="p-6 lg:p-8">
      {/* Header */}
      <div className="mb-8">
        <h1 className="text-foreground text-2xl font-bold">
          Olá, {user.displayName || user.email}!
        </h1>
        <p className="text-muted-foreground mt-1">
          Acompanhe o resumo das operações do marketplace
        </p>
      </div>

      {/* KPI Cards */}
      <div className="mb-8 grid grid-cols-2 gap-4 lg:grid-cols-4">
        {stats.map((stat) => (
          <div key={stat.label} className="bg-card border-border rounded-xl border p-5 shadow-sm">
            <div className="flex items-center gap-3">
              <div className={`rounded-lg p-2.5 ${stat.color}`}>
                <stat.icon className="h-5 w-5" />
              </div>
              <div>
                <p className="text-foreground text-2xl font-bold">{stat.value}</p>
                <p className="text-muted-foreground text-sm">{stat.label}</p>
              </div>
            </div>
          </div>
        ))}
      </div>

      <div className="grid gap-6 lg:grid-cols-3">
        {/* Recent Orders */}
        <div className="bg-card border-border rounded-xl border shadow-sm lg:col-span-2">
          <div className="border-border flex items-center justify-between border-b p-4">
            <h2 className="text-foreground font-semibold">Pedidos Recentes</h2>
            <Link href="/pedidos" className="text-btn-primary-bg text-sm hover:underline">
              Ver todos
            </Link>
          </div>
          <div className="divide-border divide-y">
            {recentOrders && recentOrders.length > 0 ? (
              recentOrders.map((order) => {
                const statusConfig =
                  ORDER_STATUS_CONFIG[order.status as keyof typeof ORDER_STATUS_CONFIG];
                return (
                  <Link
                    key={order.id}
                    href={`/pedidos?order=${order.id}`}
                    className="hover:bg-muted/50 flex items-center gap-4 p-4 transition-colors"
                  >
                    <div className="min-w-0 flex-1">
                      <div className="flex items-center gap-2">
                        <span className="text-foreground font-medium">{order.code}</span>
                        <Badge variant={statusConfig?.variant || 'default'} strong={false}>
                          {statusConfig?.label || order.status}
                        </Badge>
                      </div>
                      <p className="text-muted-foreground mt-0.5 truncate text-sm">
                        {(order.client as { name: string })?.name || 'Cliente'} •{' '}
                        {(order.seller as { name: string })?.name || 'Vendedor'}
                      </p>
                    </div>
                    <div className="shrink-0 text-right">
                      <p className="text-foreground font-medium">{formatCurrency(order.total)}</p>
                      <p className="text-muted-foreground text-xs">
                        {(order.analyst as { initials: string })?.initials || '--'}
                      </p>
                    </div>
                  </Link>
                );
              })
            ) : (
              <div className="text-muted-foreground p-8 text-center">
                <ShoppingCart className="mx-auto mb-2 h-10 w-10 opacity-50" />
                <p>Nenhum pedido encontrado</p>
              </div>
            )}
          </div>
        </div>

        {/* Quick Links & Alerts */}
        <div className="space-y-6">
          {/* Quick Links */}
          <div className="bg-card border-border rounded-xl border p-4 shadow-sm">
            <h2 className="text-foreground mb-4 font-semibold">Acesso Rápido</h2>
            <div className="space-y-2">
              {quickLinks.map((link) => (
                <Link
                  key={link.href}
                  href={link.href}
                  className="hover:bg-muted flex items-center justify-between rounded-lg p-3 transition-colors"
                >
                  <div className="flex items-center gap-3">
                    <link.icon className="text-muted-foreground h-5 w-5" />
                    <span className="text-foreground font-medium">{link.label}</span>
                  </div>
                  <Badge variant="default" strong={false}>
                    {link.count}
                  </Badge>
                </Link>
              ))}
            </div>
          </div>

          {/* Alerts */}
          <div className="bg-card border-border rounded-xl border p-4 shadow-sm">
            <h2 className="text-foreground mb-4 font-semibold">Alertas</h2>
            <div className="space-y-3">
              {(pendingOrders || 0) > 0 && (
                <div className="bg-badge-warning-bg flex items-start gap-3 rounded-lg p-3">
                  <AlertCircle className="text-badge-warning-solid-bg mt-0.5 h-5 w-5 shrink-0" />
                  <div>
                    <p className="text-foreground font-medium">
                      {pendingOrders} pedido{(pendingOrders || 0) !== 1 ? 's' : ''} aguardando
                    </p>
                    <p className="text-muted-foreground text-sm">
                      Pedidos não iniciados ou em andamento
                    </p>
                  </div>
                </div>
              )}
              {(inTransitOrders || 0) > 0 && (
                <div className="bg-badge-info-bg flex items-start gap-3 rounded-lg p-3">
                  <Truck className="text-badge-info-solid-bg mt-0.5 h-5 w-5 shrink-0" />
                  <div>
                    <p className="text-foreground font-medium">
                      {inTransitOrders} pedido{(inTransitOrders || 0) !== 1 ? 's' : ''} em trânsito
                    </p>
                    <p className="text-muted-foreground text-sm">
                      Confirmados ou em rota de entrega
                    </p>
                  </div>
                </div>
              )}
              {(pendingOrders || 0) === 0 && (inTransitOrders || 0) === 0 && (
                <div className="bg-badge-success-bg flex items-start gap-3 rounded-lg p-3">
                  <CheckCircle className="text-badge-success-solid-bg mt-0.5 h-5 w-5 shrink-0" />
                  <div>
                    <p className="text-foreground font-medium">Tudo em dia!</p>
                    <p className="text-muted-foreground text-sm">Nenhum alerta pendente</p>
                  </div>
                </div>
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
