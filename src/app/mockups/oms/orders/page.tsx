'use client';

import * as React from 'react';
import { Suspense } from 'react';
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
} from 'lucide-react';
import { cn } from '@/lib/utils';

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

// Mock data
interface Order {
  id: string;
  code: string;
  status: string;
  client: {
    id: string;
    name: string;
    initials: string;
  };
  seller: {
    id: string;
    name: string;
    initials: string;
  };
  analyst: {
    id: string;
    name: string;
    initials: string;
  };
  value: number;
  items: number;
  deliveryDate: string;
  createdAt: string;
  address: string;
  notes?: string;
}

const MOCK_ORDERS: Order[] = [
  {
    id: '1',
    code: 'PED-2847',
    status: 'not_started',
    client: { id: 'c1', name: 'Restaurante Sabor & Arte', initials: 'SA' },
    seller: { id: 's1', name: 'Distribuidora ABC', initials: 'AB' },
    analyst: { id: 'u1', name: 'Maria Silva', initials: 'MS' },
    value: 2450.0,
    items: 12,
    deliveryDate: '2025-12-03',
    createdAt: '2025-12-02T10:30:00',
    address: 'Rua das Flores, 123 - Centro, São Paulo - SP',
  },
  {
    id: '2',
    code: 'PED-2846',
    status: 'not_started',
    client: { id: 'c2', name: 'Padaria Central', initials: 'PC' },
    seller: { id: 's2', name: 'Fornecedor XYZ', initials: 'XY' },
    analyst: { id: 'u2', name: 'João Santos', initials: 'JS' },
    value: 890.5,
    items: 5,
    deliveryDate: '2025-12-03',
    createdAt: '2025-12-02T09:15:00',
    address: 'Av. Brasil, 456 - Vila Nova, São Paulo - SP',
  },
  {
    id: '3',
    code: 'PED-2845',
    status: 'in_progress',
    client: { id: 'c3', name: 'Bar do João', initials: 'BJ' },
    seller: { id: 's3', name: 'Bebidas Premium', initials: 'BP' },
    analyst: { id: 'u1', name: 'Maria Silva', initials: 'MS' },
    value: 1200.0,
    items: 8,
    deliveryDate: '2025-12-02',
    createdAt: '2025-12-01T16:45:00',
    address: 'Rua Augusta, 789 - Consolação, São Paulo - SP',
    notes: 'Cliente solicitou entrega após às 14h',
  },
  {
    id: '4',
    code: 'PED-2844',
    status: 'in_progress',
    client: { id: 'c4', name: 'Lanchonete Express', initials: 'LE' },
    seller: { id: 's1', name: 'Distribuidora ABC', initials: 'AB' },
    analyst: { id: 'u2', name: 'João Santos', initials: 'JS' },
    value: 567.0,
    items: 3,
    deliveryDate: '2025-12-02',
    createdAt: '2025-12-01T14:20:00',
    address: 'Rua Vergueiro, 321 - Liberdade, São Paulo - SP',
  },
  {
    id: '5',
    code: 'PED-2843',
    status: 'confirmed',
    client: { id: 'c5', name: 'Café Aroma', initials: 'CA' },
    seller: { id: 's2', name: 'Fornecedor XYZ', initials: 'XY' },
    analyst: { id: 'u1', name: 'Maria Silva', initials: 'MS' },
    value: 3200.0,
    items: 15,
    deliveryDate: '2025-12-02',
    createdAt: '2025-12-01T11:00:00',
    address: 'Av. Paulista, 1000 - Bela Vista, São Paulo - SP',
  },
  {
    id: '6',
    code: 'PED-2842',
    status: 'in_delivery',
    client: { id: 'c6', name: 'Pizzaria Napoli', initials: 'PN' },
    seller: { id: 's3', name: 'Bebidas Premium', initials: 'BP' },
    analyst: { id: 'u2', name: 'João Santos', initials: 'JS' },
    value: 1850.0,
    items: 10,
    deliveryDate: '2025-12-02',
    createdAt: '2025-11-30T09:30:00',
    address: 'Rua Oscar Freire, 567 - Pinheiros, São Paulo - SP',
  },
  {
    id: '7',
    code: 'PED-2841',
    status: 'delivered',
    client: { id: 'c7', name: 'Churrascaria Gaúcha', initials: 'CG' },
    seller: { id: 's1', name: 'Distribuidora ABC', initials: 'AB' },
    analyst: { id: 'u1', name: 'Maria Silva', initials: 'MS' },
    value: 4500.0,
    items: 20,
    deliveryDate: '2025-12-01',
    createdAt: '2025-11-29T15:00:00',
    address: 'Av. Rebouças, 890 - Jardins, São Paulo - SP',
  },
  {
    id: '8',
    code: 'PED-2840',
    status: 'delivered',
    client: { id: 'c2', name: 'Padaria Central', initials: 'PC' },
    seller: { id: 's2', name: 'Fornecedor XYZ', initials: 'XY' },
    analyst: { id: 'u2', name: 'João Santos', initials: 'JS' },
    value: 720.0,
    items: 4,
    deliveryDate: '2025-12-01',
    createdAt: '2025-11-28T10:00:00',
    address: 'Av. Brasil, 456 - Vila Nova, São Paulo - SP',
  },
  {
    id: '9',
    code: 'PED-2839',
    status: 'canceled',
    client: { id: 'c8', name: 'Bistro Francês', initials: 'BF' },
    seller: { id: 's3', name: 'Bebidas Premium', initials: 'BP' },
    analyst: { id: 'u1', name: 'Maria Silva', initials: 'MS' },
    value: 2100.0,
    items: 7,
    deliveryDate: '2025-12-02',
    createdAt: '2025-11-30T14:00:00',
    address: 'Rua Haddock Lobo, 234 - Cerqueira César, São Paulo - SP',
    notes: 'Cancelado a pedido do cliente',
  },
];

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
  order: Order;
  onClick: () => void;
  onStatusChange: (orderId: string, newStatus: string) => void;
}) {
  const status = ORDER_STATUSES.find((s) => s.id === order.status)!;
  const allowedTransitions = ALLOWED_TRANSITIONS[order.status];

  return (
    <div
      className="bg-card border-border hover:border-muted-foreground/30 group cursor-pointer rounded-lg border p-4 shadow-sm transition-all hover:shadow-md"
      onClick={onClick}
      role="button"
      tabIndex={0}
      onKeyDown={(e) => e.key === 'Enter' && onClick()}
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
          className="text-muted-foreground hover:bg-muted -mt-1 -mr-1 rounded p-1 opacity-0 transition-opacity group-hover:opacity-100"
          onClick={(e) => e.stopPropagation()}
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
        <div className="text-muted-foreground flex items-center gap-1 text-xs">
          <Calendar className="h-3 w-3" />
          <span>{formatDate(order.deliveryDate)}</span>
        </div>
        <span className="text-muted-foreground text-xs">{order.items} itens</span>
      </div>

      {/* Quick Actions */}
      {allowedTransitions.length > 0 && (
        <div className="mt-3 flex flex-wrap gap-1">
          {allowedTransitions.slice(0, 2).map((targetStatus) => {
            const target = ORDER_STATUSES.find((s) => s.id === targetStatus)!;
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
                  onStatusChange(order.id, targetStatus);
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
function OrderRow({ order, onClick }: { order: Order; onClick: () => void }) {
  const status = ORDER_STATUSES.find((s) => s.id === order.status)!;

  return (
    <tr
      className="border-border hover:bg-muted/50 cursor-pointer border-b transition-colors"
      onClick={onClick}
      role="button"
      tabIndex={0}
      onKeyDown={(e) => e.key === 'Enter' && onClick()}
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
      <td className="text-muted-foreground px-4 py-3 text-sm">{formatDate(order.deliveryDate)}</td>
    </tr>
  );
}

// Order Detail Modal
function OrderDetailModal({
  order,
  isOpen,
  onClose,
  onStatusChange,
}: {
  order: Order | null;
  isOpen: boolean;
  onClose: () => void;
  onStatusChange: (orderId: string, newStatus: string) => void;
}) {
  if (!order) return null;

  const status = ORDER_STATUSES.find((s) => s.id === order.status)!;
  const allowedTransitions = ALLOWED_TRANSITIONS[order.status];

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
          <span className="text-foreground text-xl font-bold">{formatCurrency(order.value)}</span>
        </div>

        {/* Parties */}
        <div className="grid gap-4 md:grid-cols-3">
          <div className="bg-muted/50 rounded-lg p-4">
            <div className="mb-2 flex items-center gap-2">
              <Building2 className="text-muted-foreground h-4 w-4" />
              <span className="text-muted-foreground text-xs font-medium tracking-wide uppercase">
                Cliente
              </span>
            </div>
            <div className="flex items-center gap-2">
              <div className="bg-muted flex h-10 w-10 items-center justify-center rounded-full text-sm font-semibold">
                {order.client.initials}
              </div>
              <span className="text-foreground font-medium">{order.client.name}</span>
            </div>
          </div>

          <div className="bg-muted/50 rounded-lg p-4">
            <div className="mb-2 flex items-center gap-2">
              <Store className="text-muted-foreground h-4 w-4" />
              <span className="text-muted-foreground text-xs font-medium tracking-wide uppercase">
                Vendedor
              </span>
            </div>
            <div className="flex items-center gap-2">
              <div className="bg-muted flex h-10 w-10 items-center justify-center rounded-full text-sm font-semibold">
                {order.seller.initials}
              </div>
              <span className="text-foreground font-medium">{order.seller.name}</span>
            </div>
          </div>

          <div className="bg-muted/50 rounded-lg p-4">
            <div className="mb-2 flex items-center gap-2">
              <UserCircle className="text-muted-foreground h-4 w-4" />
              <span className="text-muted-foreground text-xs font-medium tracking-wide uppercase">
                Analista
              </span>
            </div>
            <div className="flex items-center gap-2">
              <div className="bg-btn-primary-bg text-btn-primary-text flex h-10 w-10 items-center justify-center rounded-full text-sm font-semibold">
                {order.analyst.initials}
              </div>
              <span className="text-foreground font-medium">{order.analyst.name}</span>
            </div>
          </div>
        </div>

        {/* Details */}
        <div className="space-y-3">
          <div className="flex items-start gap-3">
            <MapPin className="text-muted-foreground mt-0.5 h-4 w-4" />
            <div>
              <span className="text-muted-foreground text-xs font-medium tracking-wide uppercase">
                Endereço de entrega
              </span>
              <p className="text-foreground">{order.address}</p>
            </div>
          </div>

          <div className="flex items-start gap-3">
            <Calendar className="text-muted-foreground mt-0.5 h-4 w-4" />
            <div>
              <span className="text-muted-foreground text-xs font-medium tracking-wide uppercase">
                Data de entrega
              </span>
              <p className="text-foreground">{formatDate(order.deliveryDate)}</p>
            </div>
          </div>

          <div className="flex items-start gap-3">
            <Package className="text-muted-foreground mt-0.5 h-4 w-4" />
            <div>
              <span className="text-muted-foreground text-xs font-medium tracking-wide uppercase">
                Itens
              </span>
              <p className="text-foreground">{order.items} produtos</p>
            </div>
          </div>

          {order.notes && (
            <div className="flex items-start gap-3">
              <FileText className="text-muted-foreground mt-0.5 h-4 w-4" />
              <div>
                <span className="text-muted-foreground text-xs font-medium tracking-wide uppercase">
                  Observações
                </span>
                <p className="text-foreground">{order.notes}</p>
              </div>
            </div>
          )}
        </div>

        {/* Status Actions */}
        {allowedTransitions.length > 0 && (
          <div className="border-border border-t pt-4">
            <span className="text-muted-foreground mb-3 block text-xs font-medium tracking-wide uppercase">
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
                    onClick={() => onStatusChange(order.id, targetStatus)}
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

function OrdersPageContent() {
  const router = useRouter();
  const searchParams = useSearchParams();

  // State
  const [viewMode, setViewMode] = React.useState<'kanban' | 'list'>('kanban');
  const [orders, setOrders] = React.useState(MOCK_ORDERS);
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
    const orderId = searchParams.get('order');
    if (orderId) {
      const order = orders.find((o) => o.id === orderId || o.code === orderId);
      if (order) {
        setSelectedOrder(order);
      }
    }
  }, [searchParams, orders]);

  // Handle order selection
  const handleOrderClick = (order: Order) => {
    setSelectedOrder(order);
    // Update URL for deep linking
    router.push(`/mockups/oms/orders?order=${order.code}`, { scroll: false });
  };

  // Handle modal close
  const handleModalClose = () => {
    setSelectedOrder(null);
    router.push('/mockups/oms/orders', { scroll: false });
  };

  // Handle status change
  const handleStatusChange = (orderId: string, newStatus: string) => {
    setOrders((prev) =>
      prev.map((order) => (order.id === orderId ? { ...order, status: newStatus } : order))
    );
    // Update selected order if it's the one being changed
    if (selectedOrder?.id === orderId) {
      setSelectedOrder((prev) => (prev ? { ...prev, status: newStatus } : null));
    }
  };

  // Filter orders
  const filteredOrders = React.useMemo(() => {
    return orders.filter((order) => {
      if (filters.search) {
        const search = filters.search.toLowerCase();
        if (
          !order.code.toLowerCase().includes(search) &&
          !order.client.name.toLowerCase().includes(search) &&
          !order.seller.name.toLowerCase().includes(search)
        ) {
          return false;
        }
      }
      if (filters.analyst && order.analyst.id !== filters.analyst) {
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
          <p className="text-muted-foreground mt-1">Gerencie os pedidos do marketplace</p>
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
          <Search className="text-muted-foreground pointer-events-none absolute top-1/2 left-3 h-4 w-4 -translate-y-1/2" />
          <input
            type="text"
            placeholder="Buscar por código, cliente..."
            className="border-input bg-background placeholder:text-muted-foreground focus-visible:ring-ring h-9 w-full rounded-md border py-2 pr-3 pl-9 text-sm focus-visible:ring-1 focus-visible:outline-none"
            value={filters.search}
            onChange={(e) => setFilters((prev) => ({ ...prev, search: e.target.value }))}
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
            {ORDER_STATUSES.map((status) => (
              <div key={status.id} className="flex w-80 flex-shrink-0 flex-col">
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
                      order={order}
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
                  <th className="text-muted-foreground px-4 py-3 text-left text-xs font-semibold tracking-wide uppercase">
                    Pedido
                  </th>
                  <th className="text-muted-foreground px-4 py-3 text-left text-xs font-semibold tracking-wide uppercase">
                    Cliente
                  </th>
                  <th className="text-muted-foreground px-4 py-3 text-left text-xs font-semibold tracking-wide uppercase">
                    Vendedor
                  </th>
                  <th className="text-muted-foreground px-4 py-3 text-left text-xs font-semibold tracking-wide uppercase">
                    Analista
                  </th>
                  <th className="text-muted-foreground px-4 py-3 text-left text-xs font-semibold tracking-wide uppercase">
                    Status
                  </th>
                  <th className="text-muted-foreground px-4 py-3 text-right text-xs font-semibold tracking-wide uppercase">
                    Valor
                  </th>
                  <th className="text-muted-foreground px-4 py-3 text-left text-xs font-semibold tracking-wide uppercase">
                    Entrega
                  </th>
                </tr>
              </thead>
              <tbody>
                {filteredOrders.map((order) => (
                  <OrderRow key={order.id} order={order} onClick={() => handleOrderClick(order)} />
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
      />
    </div>
  );
}

export default function OrdersPage() {
  return (
    <Suspense fallback={<div className="p-6">Carregando...</div>}>
      <OrdersPageContent />
    </Suspense>
  );
}
