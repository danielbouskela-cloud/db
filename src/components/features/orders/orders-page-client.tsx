'use client';

import * as React from 'react';
import { useRouter, useSearchParams } from 'next/navigation';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Modal } from '@/components/ui/modal';
import {
  LayoutGrid,
  List,
  Search,
  Filter,
  ChevronDown,
  Calendar,
  User,
  Package,
  Clock,
  CheckCircle,
  Truck,
  XCircle,
  MoreVertical,
  ArrowRight,
  Building2,
  Store,
  UserCircle,
  FileText,
  MapPin,
  Loader2,
} from 'lucide-react';
import { cn } from '@/lib/utils';
import {
  updateOrderStatus,
  getOrderStatusHistory,
  type Order,
  type OrderStatus,
  type OrderStatusHistory,
} from '@/actions/orders';

// Order status configuration
const ORDER_STATUSES = [
  { id: 'not_started', label: 'Não Iniciado', icon: Clock, variant: 'default' as const },
  { id: 'in_progress', label: 'Em Andamento', icon: Package, variant: 'info' as const },
  { id: 'confirmed', label: 'Confirmado', icon: CheckCircle, variant: 'caution' as const },
  { id: 'in_delivery', label: 'Em Rota', icon: Truck, variant: 'warning' as const },
  { id: 'delivered', label: 'Entregue', icon: CheckCircle, variant: 'success' as const },
  { id: 'canceled', label: 'Cancelado', icon: XCircle, variant: 'critical' as const },
] as const;

// Semantic transitions allowed
const ALLOWED_TRANSITIONS: Record<string, string[]> = {
  not_started: ['in_progress', 'canceled'],
  in_progress: ['confirmed', 'canceled'],
  confirmed: ['in_delivery', 'canceled'],
  in_delivery: ['delivered', 'canceled'],
  delivered: [],
  canceled: [],
};

interface OrdersPageClientProps {
  initialOrders: Order[];
  canWrite: boolean;
}

// Helper to get initials from name
function getInitials(name: string): string {
  return name
    .split(' ')
    .map((w) => w[0])
    .slice(0, 2)
    .join('')
    .toUpperCase();
}

// Helper to transform Order to display format
function transformOrderForDisplay(order: Order) {
  return {
    ...order,
    client: {
      id: order.clientId,
      name: order.clientName || '—',
      initials: getInitials(order.clientName || ''),
    },
    seller: {
      id: order.sellerId,
      name: order.sellerName || '—',
      initials: getInitials(order.sellerName || ''),
    },
    analyst: {
      id: order.analystId,
      name: order.analystName || '—',
      initials: getInitials(order.analystName || ''),
    },
    value: order.totalValue,
    items: order.items.length,
    deliveryDate: order.deliveryDate,
    address: order.deliveryAddress,
  };
}

// Format currency
function formatCurrency(value: number): string {
  return new Intl.NumberFormat('pt-BR', {
    style: 'currency',
    currency: 'BRL',
  }).format(value);
}

// Format date
function formatDate(date: string): string {
  return new Intl.DateTimeFormat('pt-BR', {
    day: '2-digit',
    month: '2-digit',
    year: 'numeric',
  }).format(new Date(date));
}

// Order Card Component
function OrderCard({
  order,
  onClick,
  onStatusChange,
}: {
  order: ReturnType<typeof transformOrderForDisplay>;
  onClick: () => void;
  onStatusChange: (orderId: string, newStatus: OrderStatus) => Promise<void>;
}) {
  const status = ORDER_STATUSES.find((s) => s.id === order.status)!;
  const allowedTransitions = ALLOWED_TRANSITIONS[order.status] || [];

  return (
    <div
      className="bg-card border-border hover:border-muted-foreground/30 group cursor-pointer rounded-lg border p-4 shadow-sm transition-all hover:shadow-md"
      onClick={onClick}
      role="button"
      tabIndex={0}
      onKeyDown={e => e.key === 'Enter' && onClick()}
    >
      {/* Header */}
      <div className="mb-3 flex items-start justify-between">
        <div>
          <span className="text-foreground font-mono text-sm font-semibold">{order.code}</span>
          <Badge variant={status.variant} strong={false} className="ml-2">
            {status.label}
          </Badge>
        </div>
        <button
          className="text-muted-foreground hover:bg-muted -mr-1 -mt-1 rounded p-1 opacity-0 transition-opacity group-hover:opacity-100"
          onClick={e => e.stopPropagation()}
          aria-label="Mais opções"
        >
          <MoreVertical className="h-4 w-4" />
        </button>
      </div>

      {/* Value */}
      <p className="text-foreground mb-3 text-lg font-bold">{formatCurrency(order.value)}</p>

      {/* Collapsed Parties */}
      <div className="space-y-2 text-sm">
        <div className="flex items-center gap-2">
          <Building2 className="text-muted-foreground h-4 w-4" />
          <span className="text-muted-foreground truncate">{order.client.name}</span>
        </div>
        <div className="flex items-center gap-2">
          <Store className="text-muted-foreground h-4 w-4" />
          <span className="text-muted-foreground truncate">{order.seller.name}</span>
        </div>
        <div className="flex items-center gap-2">
          <UserCircle className="text-muted-foreground h-4 w-4" />
          <span className="text-muted-foreground truncate">{order.analyst.name}</span>
        </div>
      </div>

      {/* Footer */}
      <div className="border-border mt-3 flex items-center justify-between border-t pt-3">
        <div className="flex items-center gap-1 text-xs text-muted-foreground">
          <Calendar className="h-3 w-3" />
          <span>{formatDate(order.deliveryDate)}</span>
        </div>
        <span className="text-muted-foreground text-xs">{order.items} itens</span>
      </div>

      {/* Quick Actions */}
      {allowedTransitions.length > 0 && (
        <div className="mt-3 flex flex-wrap gap-1">
          {allowedTransitions.slice(0, 2).map(targetStatus => {
            const target = ORDER_STATUSES.find(s => s.id === targetStatus)!;
            return (
              <button
                key={targetStatus}
                className={cn(
                  'flex items-center gap-1 rounded px-2 py-1 text-xs font-medium transition-colors',
                  targetStatus === 'canceled'
                    ? 'text-badge-critical-text hover:bg-badge-critical-bg'
                    : 'text-btn-secondary-text hover:bg-muted'
                )}
                onClick={(e) => {
                  e.stopPropagation();
                  onStatusChange(order.id, targetStatus as OrderStatus);
                }}
              >
                <ArrowRight className="h-3 w-3" />
                {target.label}
              </button>
            );
          })}
        </div>
      )}
    </div>
  );
}

// Order Row Component
function OrderRow({
  order,
  onClick,
}: {
  order: ReturnType<typeof transformOrderForDisplay>;
  onClick: () => void;
}) {
  const status = ORDER_STATUSES.find((s) => s.id === order.status)!;

  return (
    <tr
      className="border-border hover:bg-muted/50 cursor-pointer border-b transition-colors"
      onClick={onClick}
      role="button"
      tabIndex={0}
      onKeyDown={e => e.key === 'Enter' && onClick()}
    >
      <td className="px-4 py-3">
        <span className="text-foreground font-mono text-sm font-semibold">{order.code}</span>
      </td>
      <td className="px-4 py-3">
        <div className="flex items-center gap-2">
          <div className="bg-muted flex h-8 w-8 items-center justify-center rounded-full text-xs font-semibold">
            {order.client.initials}
          </div>
          <span className="text-foreground truncate text-sm">{order.client.name}</span>
        </div>
      </td>
      <td className="px-4 py-3">
        <div className="flex items-center gap-2">
          <div className="bg-muted flex h-8 w-8 items-center justify-center rounded-full text-xs font-semibold">
            {order.seller.initials}
          </div>
          <span className="text-foreground truncate text-sm">{order.seller.name}</span>
        </div>
      </td>
      <td className="px-4 py-3">
        <div className="flex items-center gap-2">
          <div className="bg-btn-primary-bg text-btn-primary-text flex h-8 w-8 items-center justify-center rounded-full text-xs font-semibold">
            {order.analyst.initials}
          </div>
          <span className="text-foreground truncate text-sm">{order.analyst.name}</span>
        </div>
      </td>
      <td className="px-4 py-3">
        <Badge variant={status.variant} strong={false}>
          {status.label}
        </Badge>
      </td>
      <td className="text-foreground px-4 py-3 text-right font-semibold">
        {formatCurrency(order.value)}
      </td>
      <td className="text-muted-foreground px-4 py-3 text-sm">
        {formatDate(order.deliveryDate)}
      </td>
    </tr>
  );
}

// Order Detail Modal
function OrderDetailModal({
  order,
  isOpen,
  onClose,
  onStatusChange,
  canWrite,
}: {
  order: Order | null;
  isOpen: boolean;
  onClose: () => void;
  onStatusChange: (orderId: string, newStatus: OrderStatus) => Promise<void>;
  canWrite: boolean;
}) {
  const [statusHistory, setStatusHistory] = React.useState<OrderStatusHistory[]>([]);
  const [isLoadingHistory, setIsLoadingHistory] = React.useState(false);

  React.useEffect(() => {
    if (order && isOpen) {
      setIsLoadingHistory(true);
      getOrderStatusHistory(order.id).then((result) => {
        if (result.success) {
          setStatusHistory(result.data);
        }
        setIsLoadingHistory(false);
      });
    }
  }, [order, isOpen]);

  if (!order) return null;

  const displayOrder = transformOrderForDisplay(order);
  const status = ORDER_STATUSES.find((s) => s.id === order.status)!;
  const allowedTransitions = ALLOWED_TRANSITIONS[order.status] || [];

  return (
    <Modal
      isOpen={isOpen}
      onClose={onClose}
      title={`Pedido ${order.code}`}
      className="md:w-[600px]"
    >
      <div className="space-y-6">
        {/* Status */}
        <div className="flex items-center justify-between">
          <Badge variant={status.variant} strong className="text-base">
            <status.icon className="mr-1 h-4 w-4" />
            {status.label}
          </Badge>
          <span className="text-foreground text-xl font-bold">{formatCurrency(displayOrder.value)}</span>
        </div>

        {/* Parties */}
        <div className="grid gap-4 md:grid-cols-3">
          <div className="bg-muted/50 rounded-lg p-4">
            <div className="mb-2 flex items-center gap-2">
              <Building2 className="text-muted-foreground h-4 w-4" />
              <span className="text-muted-foreground text-xs font-medium uppercase tracking-wide">
                Cliente
              </span>
            </div>
            <div className="flex items-center gap-2">
              <div className="bg-muted flex h-10 w-10 items-center justify-center rounded-full text-sm font-semibold">
                {displayOrder.client.initials}
              </div>
              <span className="text-foreground font-medium">{displayOrder.client.name}</span>
            </div>
          </div>

          <div className="bg-muted/50 rounded-lg p-4">
            <div className="mb-2 flex items-center gap-2">
              <Store className="text-muted-foreground h-4 w-4" />
              <span className="text-muted-foreground text-xs font-medium uppercase tracking-wide">
                Vendedor
              </span>
            </div>
            <div className="flex items-center gap-2">
              <div className="bg-muted flex h-10 w-10 items-center justify-center rounded-full text-sm font-semibold">
                {displayOrder.seller.initials}
              </div>
              <span className="text-foreground font-medium">{displayOrder.seller.name}</span>
            </div>
          </div>

          <div className="bg-muted/50 rounded-lg p-4">
            <div className="mb-2 flex items-center gap-2">
              <UserCircle className="text-muted-foreground h-4 w-4" />
              <span className="text-muted-foreground text-xs font-medium uppercase tracking-wide">
                Analista
              </span>
            </div>
            <div className="flex items-center gap-2">
              <div className="bg-btn-primary-bg text-btn-primary-text flex h-10 w-10 items-center justify-center rounded-full text-sm font-semibold">
                {displayOrder.analyst.initials}
              </div>
              <span className="text-foreground font-medium">{displayOrder.analyst.name}</span>
            </div>
          </div>
        </div>

        {/* Order Items */}
        {order.items.length > 0 && (
          <div className="space-y-2">
            <span className="text-muted-foreground text-xs font-medium uppercase tracking-wide">
              Itens do Pedido
            </span>
            <div className="bg-muted/50 rounded-lg p-4">
              <div className="space-y-2">
                {order.items.map((item) => (
                  <div key={item.id} className="flex items-center justify-between text-sm">
                    <span className="text-foreground">
                      {item.productName || 'Produto'} × {item.quantity}
                    </span>
                    <span className="text-foreground font-semibold">
                      {formatCurrency(item.totalPrice)}
                    </span>
                  </div>
                ))}
              </div>
            </div>
          </div>
        )}

        {/* Details */}
        <div className="space-y-3">
          <div className="flex items-start gap-3">
            <MapPin className="text-muted-foreground mt-0.5 h-4 w-4" />
            <div>
              <span className="text-muted-foreground text-xs font-medium uppercase tracking-wide">
                Endereço de entrega
              </span>
              <p className="text-foreground">{displayOrder.address}</p>
            </div>
          </div>

          <div className="flex items-start gap-3">
            <Calendar className="text-muted-foreground mt-0.5 h-4 w-4" />
            <div>
              <span className="text-muted-foreground text-xs font-medium uppercase tracking-wide">
                Data de entrega
              </span>
              <p className="text-foreground">{formatDate(displayOrder.deliveryDate)}</p>
            </div>
          </div>

          {order.notes && (
            <div className="flex items-start gap-3">
              <FileText className="text-muted-foreground mt-0.5 h-4 w-4" />
              <div>
                <span className="text-muted-foreground text-xs font-medium uppercase tracking-wide">
                  Observações
                </span>
                <p className="text-foreground">{order.notes}</p>
              </div>
            </div>
          )}
        </div>

        {/* Status History */}
        <div className="border-border border-t pt-4">
          <span className="text-muted-foreground mb-3 block text-xs font-medium uppercase tracking-wide">
            Histórico de Status
          </span>
          {isLoadingHistory ? (
            <div className="flex items-center justify-center py-4">
              <Loader2 className="h-4 w-4 animate-spin" />
            </div>
          ) : statusHistory.length > 0 ? (
            <div className="space-y-2">
              {statusHistory.map((entry) => (
                <div key={entry.id} className="flex items-center gap-2 text-sm">
                  <span className="text-muted-foreground">
                    {entry.fromStatus
                      ? `${ORDER_STATUSES.find((s) => s.id === entry.fromStatus)?.label} → `
                      : ''}
                    {ORDER_STATUSES.find((s) => s.id === entry.toStatus)?.label}
                  </span>
                  <span className="text-muted-foreground">por {entry.changedByName || '—'}</span>
                  <span className="text-muted-foreground">
                    em {formatDate(entry.createdAt)}
                  </span>
                </div>
              ))}
            </div>
          ) : (
            <p className="text-muted-foreground text-sm">Nenhum histórico disponível</p>
          )}
        </div>

        {/* Status Actions */}
        {canWrite && allowedTransitions.length > 0 && (
          <div className="border-border border-t pt-4">
            <span className="text-muted-foreground mb-3 block text-xs font-medium uppercase tracking-wide">
              Alterar status
            </span>
            <div className="flex flex-wrap gap-2">
              {allowedTransitions.map((targetStatus) => {
                const target = ORDER_STATUSES.find((s) => s.id === targetStatus)!;
                return (
                  <Button
                    key={targetStatus}
                    variant={targetStatus === 'canceled' ? 'destructive' : 'outline'}
                    size="sm"
                    onClick={() => onStatusChange(order.id, targetStatus as OrderStatus)}
                  >
                    <target.icon className="mr-1 h-4 w-4" />
                    {target.label}
                  </Button>
                );
              })}
            </div>
          </div>
        )}
      </div>
    </Modal>
  );
}

export function OrdersPageClient({
  initialOrders,
  canWrite,
}: OrdersPageClientProps) {
  const router = useRouter();
  const searchParams = useSearchParams();

  // State
  const [viewMode, setViewMode] = React.useState<'kanban' | 'list'>('kanban');
  const [orders, setOrders] = React.useState(initialOrders);
  const [selectedOrder, setSelectedOrder] = React.useState<Order | null>(null);
  const [filters, setFilters] = React.useState({
    search: '',
    analyst: '',
    status: '',
    dateFrom: '',
    dateTo: '',
  });

  // Handle URL-based order selection (deep linking)
  React.useEffect(() => {
    const orderCode = searchParams.get('order');
    if (orderCode) {
      const order = orders.find((o) => o.code === orderCode);
      if (order) {
        setSelectedOrder(order);
      }
    }
  }, [searchParams, orders]);

  // Handle order selection
  const handleOrderClick = (order: Order) => {
    setSelectedOrder(order);
    // Update URL for deep linking
    router.push(`/oms/orders?order=${order.code}`, { scroll: false });
  };

  // Handle modal close
  const handleModalClose = () => {
    setSelectedOrder(null);
    router.push('/oms/orders', { scroll: false });
  };

  // Handle status change
  const handleStatusChange = async (orderId: string, newStatus: OrderStatus) => {
    const result = await updateOrderStatus(orderId, newStatus);
    if (result.success) {
      setOrders((prev) =>
        prev.map((order) => (order.id === orderId ? result.data : order))
      );
      // Update selected order if it's the one being changed
      if (selectedOrder?.id === orderId) {
        setSelectedOrder(result.data);
      }
    }
  };

  // Filter orders
  const filteredOrders = React.useMemo(() => {
    return orders.filter((order) => {
      if (filters.search) {
        const search = filters.search.toLowerCase();
        if (
          !order.code.toLowerCase().includes(search) &&
          !order.clientName?.toLowerCase().includes(search) &&
          !order.sellerName?.toLowerCase().includes(search)
        ) {
          return false;
        }
      }
      if (filters.analyst && order.analystId !== filters.analyst) {
        return false;
      }
      if (filters.status && order.status !== filters.status) {
        return false;
      }
      return true;
    });
  }, [orders, filters]);

  // Group orders by status for Kanban
  const ordersByStatus = React.useMemo(() => {
    const grouped: Record<string, Order[]> = {};
    ORDER_STATUSES.forEach((status) => {
      grouped[status.id] = filteredOrders.filter((order) => order.status === status.id);
    });
    return grouped;
  }, [filteredOrders]);

  return (
    <div className="flex h-screen flex-col">
      {/* Header */}
      <div className="border-border bg-background flex flex-col gap-4 border-b p-6 lg:flex-row lg:items-center lg:justify-between">
        <div>
          <h1 className="text-foreground text-2xl font-bold">Pedidos</h1>
          <p className="text-muted-foreground mt-1">
            Gerencie os pedidos do marketplace
          </p>
        </div>
        <div className="flex items-center gap-3">
          {/* View Toggle */}
          <div className="bg-muted flex rounded-lg p-1">
            <button
              onClick={() => setViewMode('kanban')}
              className={cn(
                'flex items-center gap-2 rounded-md px-3 py-1.5 text-sm font-medium transition-colors',
                viewMode === 'kanban'
                  ? 'bg-background text-foreground shadow-sm'
                  : 'text-muted-foreground hover:text-foreground'
              )}
            >
              <LayoutGrid className="h-4 w-4" />
              Kanban
            </button>
            <button
              onClick={() => setViewMode('list')}
              className={cn(
                'flex items-center gap-2 rounded-md px-3 py-1.5 text-sm font-medium transition-colors',
                viewMode === 'list'
                  ? 'bg-background text-foreground shadow-sm'
                  : 'text-muted-foreground hover:text-foreground'
              )}
            >
              <List className="h-4 w-4" />
              Lista
            </button>
          </div>
          <Button>
            <Package className="mr-2 h-4 w-4" />
            Novo Pedido
          </Button>
        </div>
      </div>

      {/* Filters */}
      <div className="border-border bg-background flex flex-wrap items-center gap-3 border-b px-6 py-3">
        {/* Search */}
        <div className="relative flex-1 md:max-w-xs">
          <Search className="text-muted-foreground pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2" />
          <input
            type="text"
            placeholder="Buscar por código, cliente..."
            className="border-input bg-background placeholder:text-muted-foreground focus-visible:ring-ring h-9 w-full rounded-md border py-2 pl-9 pr-3 text-sm focus-visible:ring-1 focus-visible:outline-none"
            value={filters.search}
            onChange={e => setFilters(prev => ({ ...prev, search: e.target.value }))}
          />
        </div>

        {/* Analyst Filter */}
        <div className="relative">
          <button className="border-input bg-background hover:bg-muted flex h-9 items-center gap-2 rounded-md border px-3 text-sm">
            <User className="h-4 w-4" />
            <span>Analista</span>
            <ChevronDown className="h-4 w-4" />
          </button>
        </div>

        {/* Status Filter */}
        <div className="relative">
          <button className="border-input bg-background hover:bg-muted flex h-9 items-center gap-2 rounded-md border px-3 text-sm">
            <Filter className="h-4 w-4" />
            <span>Status</span>
            <ChevronDown className="h-4 w-4" />
          </button>
        </div>

        {/* Date Filter */}
        <div className="relative">
          <button className="border-input bg-background hover:bg-muted flex h-9 items-center gap-2 rounded-md border px-3 text-sm">
            <Calendar className="h-4 w-4" />
            <span>Data de entrega</span>
            <ChevronDown className="h-4 w-4" />
          </button>
        </div>
      </div>

      {/* Content */}
      <div className="flex-1 overflow-auto p-6">
        {viewMode === 'kanban' ? (
          /* Kanban View */
          <div className="flex h-full gap-4 overflow-x-auto pb-4">
            {ORDER_STATUSES.map(status => (
              <div
                key={status.id}
                className="flex w-80 flex-shrink-0 flex-col"
              >
                {/* Column Header */}
                <div className="mb-3 flex items-center justify-between">
                  <div className="flex items-center gap-2">
                    <Badge variant={status.variant} strong={false}>
                      <status.icon className="mr-1 h-3 w-3" />
                      {status.label}
                    </Badge>
                    <span className="text-muted-foreground text-sm">
                      {ordersByStatus[status.id].length}
                    </span>
                  </div>
                </div>

                {/* Cards */}
                <div className="bg-muted/30 flex-1 space-y-3 overflow-y-auto rounded-lg p-3">
                  {ordersByStatus[status.id].map((order) => (
                    <OrderCard
                      key={order.id}
                      order={transformOrderForDisplay(order)}
                      onClick={() => handleOrderClick(order)}
                      onStatusChange={handleStatusChange}
                    />
                  ))}
                  {ordersByStatus[status.id].length === 0 && (
                    <div className="text-muted-foreground py-8 text-center text-sm">
                      Nenhum pedido
                    </div>
                  )}
                </div>
              </div>
            ))}
          </div>
        ) : (
          /* List View */
          <div className="bg-card border-border overflow-hidden rounded-lg border shadow-sm">
            <table className="w-full">
              <thead className="bg-muted/50">
                <tr className="border-border border-b">
                  <th className="text-muted-foreground px-4 py-3 text-left text-xs font-semibold uppercase tracking-wide">
                    Pedido
                  </th>
                  <th className="text-muted-foreground px-4 py-3 text-left text-xs font-semibold uppercase tracking-wide">
                    Cliente
                  </th>
                  <th className="text-muted-foreground px-4 py-3 text-left text-xs font-semibold uppercase tracking-wide">
                    Vendedor
                  </th>
                  <th className="text-muted-foreground px-4 py-3 text-left text-xs font-semibold uppercase tracking-wide">
                    Analista
                  </th>
                  <th className="text-muted-foreground px-4 py-3 text-left text-xs font-semibold uppercase tracking-wide">
                    Status
                  </th>
                  <th className="text-muted-foreground px-4 py-3 text-right text-xs font-semibold uppercase tracking-wide">
                    Valor
                  </th>
                  <th className="text-muted-foreground px-4 py-3 text-left text-xs font-semibold uppercase tracking-wide">
                    Entrega
                  </th>
                </tr>
              </thead>
              <tbody>
                {filteredOrders.map((order) => (
                  <OrderRow
                    key={order.id}
                    order={transformOrderForDisplay(order)}
                    onClick={() => handleOrderClick(order)}
                  />
                ))}
              </tbody>
            </table>
            {filteredOrders.length === 0 && (
              <div className="text-muted-foreground py-12 text-center">
                Nenhum pedido encontrado
              </div>
            )}
          </div>
        )}
      </div>

      {/* Order Detail Modal */}
      <OrderDetailModal
        order={selectedOrder}
        isOpen={!!selectedOrder}
        onClose={handleModalClose}
        onStatusChange={handleStatusChange}
        canWrite={canWrite}
      />
    </div>
  );
}
