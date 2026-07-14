'use client';

import * as React from 'react';
import { Plus, List, LayoutGrid } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { FilterBar } from '@/components/features/oms/filter-bar';
import { OrdersTable } from '@/components/features/oms/orders-table';
import { KanbanBoard } from '@/components/features/oms/kanban-board';
import { OrderModal } from '@/components/features/oms/order-modal';
import { mockOrders } from '@/components/features/oms/mock-data';
import type { Order, OrderStatus } from '@/components/features/oms/types';
import { cn } from '@/lib/utils';

type ViewMode = 'list' | 'kanban';

interface Filters {
  search: string;
  operador: string;
  vendedor: string;
  status: OrderStatus[];
  dataInicio: string;
  dataFim: string;
}

export default function OrdersPage() {
  const [viewMode, setViewMode] = React.useState<ViewMode>('list');
  const [orders, setOrders] = React.useState<Order[]>(mockOrders);
  const [selectedOrder, setSelectedOrder] = React.useState<Order | null>(null);
  const [isModalOpen, setIsModalOpen] = React.useState(false);
  const [filters, setFilters] = React.useState<Filters>({
    search: '',
    operador: '',
    vendedor: '',
    status: [],
    dataInicio: '',
    dataFim: '',
  });

  // Filter orders
  const filteredOrders = React.useMemo(() => {
    return orders.filter((order) => {
      // Filter by search
      if (filters.search) {
        const searchLower = filters.search.toLowerCase();
        const matchesSearch =
          order.id.toLowerCase().includes(searchLower) ||
          order.cliente.nome.toLowerCase().includes(searchLower) ||
          order.vendedor.nome.toLowerCase().includes(searchLower);
        if (!matchesSearch) return false;
      }

      // Filter by operador
      if (filters.operador && order.operador.id !== filters.operador) {
        return false;
      }

      // Filter by vendedor
      if (filters.vendedor && order.vendedor.id !== filters.vendedor) {
        return false;
      }

      // Filter by status
      if (filters.status.length > 0 && !filters.status.includes(order.status)) {
        return false;
      }

      // Filter by date range
      if (filters.dataInicio) {
        const orderDate = new Date(order.dataEntrega);
        const startDate = new Date(filters.dataInicio);
        if (orderDate < startDate) return false;
      }

      if (filters.dataFim) {
        const orderDate = new Date(order.dataEntrega);
        const endDate = new Date(filters.dataFim);
        if (orderDate > endDate) return false;
      }

      return true;
    });
  }, [orders, filters]);

  const handleOrderClick = (order: Order) => {
    setSelectedOrder(order);
    setIsModalOpen(true);
  };

  const handleCloseModal = () => {
    setIsModalOpen(false);
    setSelectedOrder(null);
  };

  const handleStatusChange = (order: Order, newStatus: OrderStatus) => {
    setOrders((prevOrders) =>
      prevOrders.map((o) =>
        o.id === order.id
          ? {
              ...o,
              status: newStatus,
              updatedAt: new Date().toISOString(),
              historico: [
                ...o.historico,
                {
                  id: `hist-${Date.now()}`,
                  status: newStatus,
                  operador: o.operador,
                  timestamp: new Date().toISOString(),
                  observacao: `Status alterado para ${newStatus}`,
                },
              ],
            }
          : o
      )
    );

    // Update selected order if it's the one being changed
    if (selectedOrder && selectedOrder.id === order.id) {
      setSelectedOrder((prev) =>
        prev
          ? {
              ...prev,
              status: newStatus,
              updatedAt: new Date().toISOString(),
              historico: [
                ...prev.historico,
                {
                  id: `hist-${Date.now()}`,
                  status: newStatus,
                  operador: prev.operador,
                  timestamp: new Date().toISOString(),
                  observacao: `Status alterado para ${newStatus}`,
                },
              ],
            }
          : null
      );
    }
  };

  return (
    <div className="flex h-full flex-col">
      {/* Header */}
      <div className="border-border border-b p-4 lg:p-6">
        <div className="mb-4 flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <h1 className="text-foreground text-2xl font-bold">Pedidos</h1>
            <p className="text-muted-foreground text-sm">
              {filteredOrders.length} pedido{filteredOrders.length !== 1 ? 's' : ''} encontrado
              {filteredOrders.length !== 1 ? 's' : ''}
            </p>
          </div>

          <div className="flex items-center gap-2">
            {/* View Toggle */}
            <div className="bg-muted flex items-center rounded-lg p-1">
              <button
                onClick={() => setViewMode('list')}
                className={cn(
                  'flex items-center gap-1 rounded-md px-3 py-1.5 text-sm font-medium transition-colors',
                  viewMode === 'list'
                    ? 'bg-background text-foreground shadow-sm'
                    : 'text-muted-foreground hover:text-foreground'
                )}
                aria-label="Visualizar como lista"
              >
                <List className="h-4 w-4" />
                <span className="hidden sm:inline">Lista</span>
              </button>
              <button
                onClick={() => setViewMode('kanban')}
                className={cn(
                  'flex items-center gap-1 rounded-md px-3 py-1.5 text-sm font-medium transition-colors',
                  viewMode === 'kanban'
                    ? 'bg-background text-foreground shadow-sm'
                    : 'text-muted-foreground hover:text-foreground'
                )}
                aria-label="Visualizar como kanban"
              >
                <LayoutGrid className="h-4 w-4" />
                <span className="hidden sm:inline">Kanban</span>
              </button>
            </div>

            <Button>
              <Plus className="mr-1 h-4 w-4" />
              <span className="hidden sm:inline">Novo Pedido</span>
              <span className="sm:hidden">Novo</span>
            </Button>
          </div>
        </div>

        {/* Filters */}
        <FilterBar filters={filters} onFilterChange={setFilters} />
      </div>

      {/* Content */}
      <div className="flex-1 overflow-auto p-4 lg:p-6">
        {viewMode === 'list' ? (
          <OrdersTable orders={filteredOrders} onOrderClick={handleOrderClick} />
        ) : (
          <KanbanBoard
            orders={filteredOrders}
            onOrderClick={handleOrderClick}
            onStatusChange={handleStatusChange}
          />
        )}
      </div>

      {/* Order Modal */}
      <OrderModal
        order={selectedOrder}
        isOpen={isModalOpen}
        onClose={handleCloseModal}
        onStatusChange={handleStatusChange}
      />
    </div>
  );
}
