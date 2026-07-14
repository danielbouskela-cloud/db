'use client';

import * as React from 'react';
import { useRouter, useSearchParams } from 'next/navigation';
import { Button } from '@/components/ui/button';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import { Plus, Search, LayoutList, LayoutGrid } from 'lucide-react';
import {
  OrdersList,
  OrdersKanban,
  OrderDetailModal,
  OrderFormModal,
} from '@/components/features/orders';
import { getOrders, getOrderByCode, updateOrderStatus } from '@/actions/orders';
import type { Order, OrderStatus, OrderFilters } from '@/types/orders';
import { ORDER_STATUS_CONFIG, ORDER_STATUSES } from '@/types/orders';
import type { Client } from '@/types/clients';
import type { Seller } from '@/types/sellers';
import type { Product } from '@/types/products';

interface OrdersPageClientProps {
  initialOrders: Order[];
  clients: Client[];
  sellers: Seller[];
  products: Product[];
}

type ViewMode = 'list' | 'kanban';

export function OrdersPageClient({
  initialOrders,
  clients,
  sellers,
  products,
}: OrdersPageClientProps) {
  const router = useRouter();
  const searchParams = useSearchParams();

  const [orders, setOrders] = React.useState<Order[]>(initialOrders);
  const [viewMode, setViewMode] = React.useState<ViewMode>('kanban');
  const [search, setSearch] = React.useState('');
  const [statusFilter, setStatusFilter] = React.useState<string>('');

  const [isFormModalOpen, setIsFormModalOpen] = React.useState(false);
  const [selectedOrder, setSelectedOrder] = React.useState<Order | null>(null);
  const [isDetailModalOpen, setIsDetailModalOpen] = React.useState(false);
  const [isUpdatingStatus, setIsUpdatingStatus] = React.useState(false);

  // Handle deep link
  React.useEffect(() => {
    const orderCode = searchParams.get('order');
    if (orderCode) {
      getOrderByCode(orderCode).then((result) => {
        if (result.success) {
          setSelectedOrder(result.data);
          setIsDetailModalOpen(true);
        }
      });
    }
  }, [searchParams]);

  const refreshOrders = React.useCallback(async () => {
    const filters: OrderFilters = {};
    if (search) filters.search = search;
    if (statusFilter) filters.status = statusFilter as OrderStatus;

    const result = await getOrders(filters);
    if (result.success) {
      setOrders(result.data);
    }
  }, [search, statusFilter]);

  // Debounced search
  React.useEffect(() => {
    const timer = setTimeout(() => {
      refreshOrders();
    }, 300);
    return () => clearTimeout(timer);
  }, [search, statusFilter, refreshOrders]);

  const handleSelectOrder = (order: Order) => {
    setSelectedOrder(order);
    setIsDetailModalOpen(true);
    // Update URL for deep linking
    router.push(`/pedidos?order=${order.code}`, { scroll: false });
  };

  const handleCloseDetail = (open: boolean) => {
    setIsDetailModalOpen(open);
    if (!open) {
      setSelectedOrder(null);
      // Clear URL param
      router.push('/pedidos', { scroll: false });
    }
  };

  const handleStatusChange = async (orderId: string, newStatus: OrderStatus) => {
    setIsUpdatingStatus(true);
    const result = await updateOrderStatus(orderId, newStatus);
    setIsUpdatingStatus(false);

    if (result.success) {
      setSelectedOrder(result.data);
      refreshOrders();
      router.refresh();
    } else {
      alert(result.error);
    }
  };

  const handleFormSuccess = () => {
    refreshOrders();
    router.refresh();
  };

  return (
    <div className="flex h-full flex-col">
      {/* Header */}
      <div className="flex items-center justify-between border-b px-6 py-4">
        <h1 className="text-2xl font-semibold">Pedidos</h1>
        <Button onClick={() => setIsFormModalOpen(true)}>
          <Plus className="mr-2 h-4 w-4" />
          Novo Pedido
        </Button>
      </div>

      {/* Filters */}
      <div className="flex flex-wrap items-center gap-4 border-b px-6 py-3">
        <div className="relative max-w-sm min-w-[200px] flex-1">
          <Search className="text-muted-foreground absolute top-1/2 left-3 h-4 w-4 -translate-y-1/2" />
          <input
            type="text"
            placeholder="Buscar por código..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="border-border bg-background text-foreground placeholder:text-muted-foreground focus:ring-ring h-10 w-full rounded-lg border pr-3 pl-10 text-sm focus:ring-2 focus:outline-none"
          />
        </div>

        <Select value={statusFilter} onValueChange={setStatusFilter}>
          <SelectTrigger className="w-[180px]">
            <SelectValue placeholder="Todos os status" />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="">Todos os status</SelectItem>
            {ORDER_STATUSES.map((status) => (
              <SelectItem key={status} value={status}>
                {ORDER_STATUS_CONFIG[status].label}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>

        {/* View Toggle */}
        <div className="flex rounded-lg border">
          <Button
            variant={viewMode === 'kanban' ? 'default' : 'ghost'}
            size="sm"
            className="rounded-r-none"
            onClick={() => setViewMode('kanban')}
          >
            <LayoutGrid className="h-4 w-4" />
          </Button>
          <Button
            variant={viewMode === 'list' ? 'default' : 'ghost'}
            size="sm"
            className="rounded-l-none"
            onClick={() => setViewMode('list')}
          >
            <LayoutList className="h-4 w-4" />
          </Button>
        </div>
      </div>

      {/* Content */}
      <div className="flex-1 overflow-auto p-6">
        {viewMode === 'kanban' ? (
          <OrdersKanban orders={orders} onSelectOrder={handleSelectOrder} />
        ) : (
          <OrdersList orders={orders} onSelect={handleSelectOrder} />
        )}
      </div>

      {/* Modals */}
      <OrderFormModal
        open={isFormModalOpen}
        onOpenChange={setIsFormModalOpen}
        clients={clients}
        sellers={sellers}
        products={products}
        onSuccess={handleFormSuccess}
      />

      <OrderDetailModal
        open={isDetailModalOpen}
        onOpenChange={handleCloseDetail}
        order={selectedOrder}
        onStatusChange={handleStatusChange}
        isUpdating={isUpdatingStatus}
      />
    </div>
  );
}
