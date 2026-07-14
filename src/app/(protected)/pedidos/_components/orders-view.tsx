'use client';

import * as React from 'react';
import { useSearchParams, useRouter } from 'next/navigation';
import {
  Search,
  Filter,
  ChevronDown,
  List,
  LayoutGrid,
  Calendar,
  User,
  ShoppingCart,
} from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
  DropdownMenuSeparator,
  DropdownMenuLabel,
} from '@/components/ui/dropdown-menu';
import { OrderDetailModal } from './order-detail-modal';

type OrderStatus =
  | 'not_started'
  | 'in_progress'
  | 'confirmed_by_seller'
  | 'in_delivery'
  | 'delivered'
  | 'canceled';

const ORDER_STATUS_CONFIG: Record<
  OrderStatus,
  { label: string; variant: 'default' | 'info' | 'warning' | 'caution' | 'success' | 'critical' }
> = {
  not_started: { label: 'Não iniciado', variant: 'default' },
  in_progress: { label: 'Em andamento', variant: 'info' },
  confirmed_by_seller: { label: 'Confirmado', variant: 'caution' },
  in_delivery: { label: 'Em rota', variant: 'warning' },
  delivered: { label: 'Entregue', variant: 'success' },
  canceled: { label: 'Cancelado', variant: 'critical' },
};

const KANBAN_COLUMNS: OrderStatus[] = [
  'not_started',
  'in_progress',
  'confirmed_by_seller',
  'in_delivery',
  'delivered',
  'canceled',
];

interface Order {
  id: string;
  code: string;
  status: OrderStatus;
  total: number;
  delivery_date: string | null;
  created_at: string;
  notes: string | null;
  client: { id: string; name: string; email: string } | null;
  seller: { id: string; name: string } | null;
  analyst: { id: string; display_name: string | null; initials: string | null } | null;
  order_items: Array<{
    id: string;
    quantity: number;
    unit_price: number;
    total: number;
    product: { id: string; name: string; sku: string } | null;
  }>;
}

interface Analyst {
  id: string;
  display_name: string | null;
  initials: string | null;
}

interface OrdersViewProps {
  initialOrders: Order[];
  analysts: Analyst[];
}

function formatCurrency(value: number): string {
  return new Intl.NumberFormat('pt-BR', {
    style: 'currency',
    currency: 'BRL',
  }).format(value);
}

function formatDate(dateString: string): string {
  return new Intl.DateTimeFormat('pt-BR').format(new Date(dateString));
}

export function OrdersView({ initialOrders, analysts }: OrdersViewProps) {
  const router = useRouter();
  const searchParams = useSearchParams();

  const [viewMode, setViewMode] = React.useState<'list' | 'kanban'>('list');
  const [searchQuery, setSearchQuery] = React.useState('');
  const [statusFilter, setStatusFilter] = React.useState<OrderStatus | 'all'>('all');
  const [analystFilter, setAnalystFilter] = React.useState<string | 'all'>('all');

  const selectedOrderId = searchParams.get('order');
  const selectedOrder = selectedOrderId
    ? initialOrders.find((o) => o.id === selectedOrderId)
    : null;

  const filteredOrders = React.useMemo(() => {
    return initialOrders.filter((order) => {
      if (statusFilter !== 'all' && order.status !== statusFilter) return false;
      if (analystFilter !== 'all' && order.analyst?.id !== analystFilter) return false;
      if (searchQuery) {
        const query = searchQuery.toLowerCase();
        return (
          order.code.toLowerCase().includes(query) ||
          order.client?.name.toLowerCase().includes(query) ||
          order.seller?.name.toLowerCase().includes(query)
        );
      }
      return true;
    });
  }, [initialOrders, statusFilter, analystFilter, searchQuery]);

  const handleOpenOrder = (orderId: string) => {
    router.push(`/pedidos?order=${orderId}`, { scroll: false });
  };

  const handleCloseModal = () => {
    router.push('/pedidos', { scroll: false });
  };

  const renderOrderCard = (order: Order, compact = false) => {
    const statusConfig = ORDER_STATUS_CONFIG[order.status];
    return (
      <div
        key={order.id}
        onClick={() => handleOpenOrder(order.id)}
        onKeyDown={(e) => (e.key === 'Enter' || e.key === ' ') && handleOpenOrder(order.id)}
        role="button"
        tabIndex={0}
        className={`bg-card border-border hover:border-muted-foreground/50 cursor-pointer rounded-lg border p-4 transition-all hover:shadow-md ${
          compact ? 'p-3' : ''
        }`}
      >
        <div className="mb-2 flex items-center justify-between">
          <span className="text-foreground font-semibold">{order.code}</span>
          <Badge variant={statusConfig.variant} strong={false}>
            {statusConfig.label}
          </Badge>
        </div>
        <div className="space-y-1 text-sm">
          <p className="text-muted-foreground truncate">
            <span className="text-foreground font-medium">{order.client?.name}</span>
          </p>
          <p className="text-muted-foreground truncate">{order.seller?.name}</p>
          <div className="flex items-center justify-between pt-2">
            <span className="text-foreground font-medium">{formatCurrency(order.total)}</span>
            <div className="text-muted-foreground flex items-center gap-2">
              {order.delivery_date && (
                <span className="text-xs">{formatDate(order.delivery_date)}</span>
              )}
              <div className="bg-badge-info-bg text-badge-info-text flex h-6 w-6 items-center justify-center rounded-full text-xs font-medium">
                {order.analyst?.initials || '--'}
              </div>
            </div>
          </div>
        </div>
      </div>
    );
  };

  return (
    <>
      {/* Filters */}
      <div className="bg-card border-border mb-6 rounded-lg border p-4 shadow-sm">
        <div className="flex flex-col gap-4 lg:flex-row">
          {/* Search */}
          <div className="relative flex-1">
            <Search className="text-muted-foreground absolute top-1/2 left-3 h-4 w-4 -translate-y-1/2" />
            <input
              type="text"
              placeholder="Buscar por código, cliente ou vendedor..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="border-border bg-background text-foreground placeholder:text-muted-foreground focus:ring-ring w-full rounded-lg border py-2 pr-4 pl-10 focus:ring-2 focus:outline-none"
            />
          </div>

          {/* Status filter */}
          <DropdownMenu>
            <DropdownMenuTrigger asChild>
              <Button variant="outline" className="min-w-36 justify-between">
                <span className="flex items-center gap-2">
                  <Filter className="h-4 w-4" />
                  {statusFilter === 'all' ? 'Status' : ORDER_STATUS_CONFIG[statusFilter].label}
                </span>
                <ChevronDown className="h-4 w-4" />
              </Button>
            </DropdownMenuTrigger>
            <DropdownMenuContent align="end" className="w-56">
              <DropdownMenuLabel>Filtrar por status</DropdownMenuLabel>
              <DropdownMenuSeparator />
              <DropdownMenuItem onClick={() => setStatusFilter('all')}>
                Todos os status
              </DropdownMenuItem>
              {Object.entries(ORDER_STATUS_CONFIG).map(([key, config]) => (
                <DropdownMenuItem key={key} onClick={() => setStatusFilter(key as OrderStatus)}>
                  {config.label}
                </DropdownMenuItem>
              ))}
            </DropdownMenuContent>
          </DropdownMenu>

          {/* Analyst filter */}
          <DropdownMenu>
            <DropdownMenuTrigger asChild>
              <Button variant="outline" className="min-w-36 justify-between">
                <span className="flex items-center gap-2">
                  <User className="h-4 w-4" />
                  {analystFilter === 'all'
                    ? 'Responsável'
                    : analysts.find((a) => a.id === analystFilter)?.display_name || 'Analista'}
                </span>
                <ChevronDown className="h-4 w-4" />
              </Button>
            </DropdownMenuTrigger>
            <DropdownMenuContent align="end" className="w-56">
              <DropdownMenuLabel>Filtrar por responsável</DropdownMenuLabel>
              <DropdownMenuSeparator />
              <DropdownMenuItem onClick={() => setAnalystFilter('all')}>
                Todos os responsáveis
              </DropdownMenuItem>
              {analysts.map((analyst) => (
                <DropdownMenuItem key={analyst.id} onClick={() => setAnalystFilter(analyst.id)}>
                  {analyst.display_name || analyst.initials}
                </DropdownMenuItem>
              ))}
            </DropdownMenuContent>
          </DropdownMenu>

          {/* View toggle */}
          <div className="border-border flex items-center overflow-hidden rounded-lg border">
            <button
              onClick={() => setViewMode('list')}
              className={`flex items-center gap-2 px-3 py-2 text-sm transition-colors ${
                viewMode === 'list'
                  ? 'bg-btn-primary-bg text-btn-primary-text'
                  : 'bg-background text-muted-foreground hover:bg-muted'
              }`}
            >
              <List className="h-4 w-4" />
              Lista
            </button>
            <button
              onClick={() => setViewMode('kanban')}
              className={`flex items-center gap-2 px-3 py-2 text-sm transition-colors ${
                viewMode === 'kanban'
                  ? 'bg-btn-primary-bg text-btn-primary-text'
                  : 'bg-background text-muted-foreground hover:bg-muted'
              }`}
            >
              <LayoutGrid className="h-4 w-4" />
              Kanban
            </button>
          </div>
        </div>
      </div>

      {/* Content */}
      {viewMode === 'list' ? (
        /* List View */
        <div className="bg-card border-border flex-1 overflow-hidden rounded-lg border shadow-sm">
          <table className="w-full">
            <thead className="bg-muted/50 border-border border-b">
              <tr>
                <th className="text-muted-foreground px-4 py-3 text-left text-sm font-medium">
                  Código
                </th>
                <th className="text-muted-foreground px-4 py-3 text-left text-sm font-medium">
                  Cliente
                </th>
                <th className="text-muted-foreground px-4 py-3 text-left text-sm font-medium">
                  Vendedor
                </th>
                <th className="text-muted-foreground px-4 py-3 text-right text-sm font-medium">
                  Valor
                </th>
                <th className="text-muted-foreground px-4 py-3 text-left text-sm font-medium">
                  <Calendar className="mr-1 inline h-4 w-4" />
                  Entrega
                </th>
                <th className="text-muted-foreground px-4 py-3 text-left text-sm font-medium">
                  Responsável
                </th>
                <th className="text-muted-foreground px-4 py-3 text-left text-sm font-medium">
                  Status
                </th>
              </tr>
            </thead>
            <tbody className="divide-border divide-y">
              {filteredOrders.map((order) => {
                const statusConfig = ORDER_STATUS_CONFIG[order.status];
                return (
                  <tr
                    key={order.id}
                    onClick={() => handleOpenOrder(order.id)}
                    className="hover:bg-muted/30 cursor-pointer transition-colors"
                  >
                    <td className="px-4 py-3">
                      <span className="text-foreground font-medium">{order.code}</span>
                    </td>
                    <td className="text-muted-foreground px-4 py-3 text-sm">
                      {order.client?.name || '-'}
                    </td>
                    <td className="text-muted-foreground px-4 py-3 text-sm">
                      {order.seller?.name || '-'}
                    </td>
                    <td className="text-foreground px-4 py-3 text-right font-medium">
                      {formatCurrency(order.total)}
                    </td>
                    <td className="text-muted-foreground px-4 py-3 text-sm">
                      {order.delivery_date ? formatDate(order.delivery_date) : '-'}
                    </td>
                    <td className="px-4 py-3">
                      <div className="flex items-center gap-2">
                        <div className="bg-badge-info-bg text-badge-info-text flex h-6 w-6 items-center justify-center rounded-full text-xs font-medium">
                          {order.analyst?.initials || '--'}
                        </div>
                        <span className="text-muted-foreground text-sm">
                          {order.analyst?.display_name || '-'}
                        </span>
                      </div>
                    </td>
                    <td className="px-4 py-3">
                      <Badge variant={statusConfig.variant} strong={false}>
                        {statusConfig.label}
                      </Badge>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>

          {filteredOrders.length === 0 && (
            <div className="p-12 text-center">
              <ShoppingCart className="text-muted-foreground mx-auto mb-4 h-12 w-12" />
              <p className="text-muted-foreground">Nenhum pedido encontrado</p>
            </div>
          )}
        </div>
      ) : (
        /* Kanban View */
        <div className="flex-1 overflow-x-auto">
          <div className="flex h-full min-w-max gap-4 pb-4">
            {KANBAN_COLUMNS.map((status) => {
              const config = ORDER_STATUS_CONFIG[status];
              const columnOrders = filteredOrders.filter((o) => o.status === status);
              return (
                <div key={status} className="bg-muted/30 flex w-72 shrink-0 flex-col rounded-xl">
                  {/* Column Header */}
                  <div className="border-border flex items-center justify-between border-b p-3">
                    <div className="flex items-center gap-2">
                      <Badge variant={config.variant} strong={false}>
                        {config.label}
                      </Badge>
                    </div>
                    <span className="text-muted-foreground text-sm font-medium">
                      {columnOrders.length}
                    </span>
                  </div>
                  {/* Column Content */}
                  <div className="flex-1 space-y-2 overflow-y-auto p-2">
                    {columnOrders.map((order) => renderOrderCard(order, true))}
                    {columnOrders.length === 0 && (
                      <div className="text-muted-foreground p-4 text-center text-sm">
                        Nenhum pedido
                      </div>
                    )}
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      )}

      {/* Order Detail Modal */}
      {selectedOrder && <OrderDetailModal order={selectedOrder} onClose={handleCloseModal} />}
    </>
  );
}
