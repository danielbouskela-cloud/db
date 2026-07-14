import { createClient } from '@/lib/supabase/server';
import { notFound } from 'next/navigation';
import Link from 'next/link';
import { ArrowLeft, Building2, Mail, Phone, MapPin, FileText, ShoppingCart } from 'lucide-react';
import { Badge } from '@/components/ui/badge';

interface PageProps {
  params: Promise<{ id: string }>;
}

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

function formatDate(dateString: string): string {
  return new Intl.DateTimeFormat('pt-BR').format(new Date(dateString));
}

export default async function ClienteDetailPage({ params }: PageProps) {
  const { id } = await params;
  const supabase = await createClient();

  const { data: client } = await supabase.from('clients').select('*').eq('id', id).single();

  if (!client) {
    notFound();
  }

  const { data: orders } = await supabase
    .from('orders')
    .select(
      `
      *,
      seller:sellers(name),
      analyst:user_profiles(display_name, initials)
    `
    )
    .eq('client_id', id)
    .order('created_at', { ascending: false })
    .limit(10);

  const { data: totalStats } = await supabase
    .from('orders')
    .select('total')
    .eq('client_id', id)
    .eq('status', 'delivered');

  const totalRevenue = totalStats?.reduce((sum, o) => sum + (o.total || 0), 0) || 0;

  return (
    <div className="p-6 lg:p-8">
      {/* Back button */}
      <Link
        href="/clientes"
        className="text-muted-foreground hover:text-foreground mb-6 inline-flex items-center gap-2"
      >
        <ArrowLeft className="h-4 w-4" />
        Voltar para clientes
      </Link>

      <div className="grid gap-6 lg:grid-cols-3">
        {/* Main Info */}
        <div className="space-y-6 lg:col-span-2">
          {/* Header */}
          <div className="bg-card border-border rounded-xl border p-6 shadow-sm">
            <div className="flex items-start gap-4">
              <div className="bg-badge-success-bg flex h-16 w-16 shrink-0 items-center justify-center rounded-xl">
                <Building2 className="text-badge-success-solid-bg h-8 w-8" />
              </div>
              <div className="min-w-0 flex-1">
                <h1 className="text-foreground mb-2 truncate text-2xl font-bold">{client.name}</h1>
                <div className="flex items-center gap-2">
                  {client.city && client.state && (
                    <Badge variant="default" strong={false}>
                      {client.city}, {client.state}
                    </Badge>
                  )}
                </div>
              </div>
            </div>
          </div>

          {/* Orders */}
          <div className="bg-card border-border rounded-xl border shadow-sm">
            <div className="border-border flex items-center justify-between border-b p-4">
              <h2 className="text-foreground font-semibold">
                Pedidos Recentes ({orders?.length || 0})
              </h2>
              <Link
                href={`/pedidos?client=${id}`}
                className="text-btn-primary-bg text-sm hover:underline"
              >
                Ver todos
              </Link>
            </div>
            <div className="divide-border divide-y">
              {orders && orders.length > 0 ? (
                orders.map((order) => {
                  const statusConfig =
                    ORDER_STATUS_CONFIG[order.status as keyof typeof ORDER_STATUS_CONFIG];
                  return (
                    <Link
                      key={order.id}
                      href={`/pedidos?order=${order.id}`}
                      className="hover:bg-muted/50 flex items-center gap-4 p-4 transition-colors"
                    >
                      <div className="bg-btn-primary-bg/10 flex h-10 w-10 shrink-0 items-center justify-center rounded-lg">
                        <ShoppingCart className="text-btn-primary-bg h-5 w-5" />
                      </div>
                      <div className="min-w-0 flex-1">
                        <div className="flex items-center gap-2">
                          <span className="text-foreground font-medium">{order.code}</span>
                          <Badge variant={statusConfig?.variant || 'default'} strong={false}>
                            {statusConfig?.label || order.status}
                          </Badge>
                        </div>
                        <p className="text-muted-foreground mt-0.5 truncate text-sm">
                          {(order.seller as { name: string })?.name || 'Vendedor'} •{' '}
                          {order.delivery_date && formatDate(order.delivery_date)}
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
        </div>

        {/* Sidebar */}
        <div className="space-y-6">
          {/* Contact Info */}
          <div className="bg-card border-border rounded-xl border p-5 shadow-sm">
            <h3 className="text-foreground mb-4 font-semibold">Informações de Contato</h3>
            <div className="space-y-3">
              <div className="flex items-center gap-3">
                <Mail className="text-muted-foreground h-4 w-4 shrink-0" />
                <span className="text-foreground truncate text-sm">{client.email}</span>
              </div>
              {client.phone && (
                <div className="flex items-center gap-3">
                  <Phone className="text-muted-foreground h-4 w-4 shrink-0" />
                  <span className="text-foreground text-sm">{client.phone}</span>
                </div>
              )}
              {client.cnpj && (
                <div className="flex items-center gap-3">
                  <FileText className="text-muted-foreground h-4 w-4 shrink-0" />
                  <span className="text-foreground text-sm">{client.cnpj}</span>
                </div>
              )}
              {client.address && (
                <div className="flex items-start gap-3">
                  <MapPin className="text-muted-foreground mt-0.5 h-4 w-4 shrink-0" />
                  <span className="text-foreground text-sm">
                    {client.address}
                    {client.city && `, ${client.city}`}
                    {client.state && ` - ${client.state}`}
                  </span>
                </div>
              )}
            </div>
          </div>

          {/* Stats */}
          <div className="bg-card border-border rounded-xl border p-5 shadow-sm">
            <h3 className="text-foreground mb-4 font-semibold">Estatísticas</h3>
            <div className="grid grid-cols-2 gap-4">
              <div className="bg-muted rounded-lg p-3 text-center">
                <p className="text-foreground text-2xl font-bold">{orders?.length || 0}</p>
                <p className="text-muted-foreground text-xs">Pedidos</p>
              </div>
              <div className="bg-muted rounded-lg p-3 text-center">
                <p className="text-foreground text-lg font-bold">{formatCurrency(totalRevenue)}</p>
                <p className="text-muted-foreground text-xs">Total</p>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
