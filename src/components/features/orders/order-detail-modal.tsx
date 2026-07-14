'use client';

import * as React from 'react';
import { Dialog, DialogContent, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table';
import { Calendar, User, Store, Users, Package } from 'lucide-react';
import type { Order, OrderStatus } from '@/types/orders';
import { ORDER_STATUS_CONFIG } from '@/types/orders';

interface OrderDetailModalProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  order: Order | null;
  onStatusChange: (orderId: string, newStatus: OrderStatus) => void;
  isUpdating?: boolean;
}

function formatPrice(price: number): string {
  return new Intl.NumberFormat('pt-BR', {
    style: 'currency',
    currency: 'BRL',
  }).format(price);
}

function formatDate(date: string | null): string {
  if (!date) return '—';
  return new Intl.DateTimeFormat('pt-BR', {
    day: '2-digit',
    month: '2-digit',
    year: 'numeric',
  }).format(new Date(date));
}

function formatDateTime(date: string): string {
  return new Intl.DateTimeFormat('pt-BR', {
    day: '2-digit',
    month: '2-digit',
    year: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
  }).format(new Date(date));
}

export function OrderDetailModal({
  open,
  onOpenChange,
  order,
  onStatusChange,
  isUpdating,
}: OrderDetailModalProps) {
  const [activeTab, setActiveTab] = React.useState<'details' | 'products' | 'history'>('details');

  if (!order) return null;

  const statusConfig = ORDER_STATUS_CONFIG[order.status];
  const nextStates = statusConfig.nextStates;

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-h-[90vh] overflow-y-auto sm:max-w-[600px]">
        <DialogHeader>
          <div className="flex items-center justify-between">
            <DialogTitle className="font-mono text-xl">{order.code}</DialogTitle>
            <Badge variant={statusConfig.variant} strong>
              {statusConfig.label}
            </Badge>
          </div>
        </DialogHeader>

        {/* Tabs */}
        <div className="flex gap-1 border-b">
          {(['details', 'products', 'history'] as const).map((tab) => (
            <button
              key={tab}
              onClick={() => setActiveTab(tab)}
              className={`px-4 py-2 text-sm font-medium transition-colors ${
                activeTab === tab
                  ? 'border-btn-primary-bg text-foreground border-b-2'
                  : 'text-muted-foreground hover:text-foreground'
              }`}
            >
              {tab === 'details' && 'Detalhes'}
              {tab === 'products' && 'Produtos'}
              {tab === 'history' && 'Histórico'}
            </button>
          ))}
        </div>

        {/* Tab Content */}
        <div className="min-h-[300px]">
          {activeTab === 'details' && (
            <div className="space-y-4">
              {/* Status Change */}
              {nextStates.length > 0 && (
                <div className="bg-muted/30 rounded-lg border p-3">
                  <p className="mb-2 text-sm font-medium">Alterar Status</p>
                  <Select
                    value=""
                    onValueChange={(value) => onStatusChange(order.id, value as OrderStatus)}
                    disabled={isUpdating}
                  >
                    <SelectTrigger className="w-full">
                      <SelectValue placeholder="Selecione o próximo status" />
                    </SelectTrigger>
                    <SelectContent>
                      {nextStates.map((status) => (
                        <SelectItem key={status} value={status}>
                          {ORDER_STATUS_CONFIG[status].label}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>
              )}

              {/* Order Info */}
              <div className="space-y-3">
                <div className="flex items-center gap-3 text-sm">
                  <Users className="text-muted-foreground h-4 w-4" />
                  <div>
                    <p className="text-muted-foreground">Cliente</p>
                    <p className="font-medium">{order.client?.name}</p>
                    <p className="text-muted-foreground text-xs">{order.client?.cnpj}</p>
                  </div>
                </div>

                <div className="flex items-center gap-3 text-sm">
                  <Store className="text-muted-foreground h-4 w-4" />
                  <div>
                    <p className="text-muted-foreground">Vendedor</p>
                    <p className="font-medium">{order.seller?.name}</p>
                  </div>
                </div>

                <div className="flex items-center gap-3 text-sm">
                  <User className="text-muted-foreground h-4 w-4" />
                  <div>
                    <p className="text-muted-foreground">Operador</p>
                    <p className="font-medium">{order.operator?.display_name}</p>
                  </div>
                </div>

                <div className="flex items-center gap-3 text-sm">
                  <Calendar className="text-muted-foreground h-4 w-4" />
                  <div>
                    <p className="text-muted-foreground">Data de Entrega</p>
                    <p className="font-medium">{formatDate(order.delivery_date)}</p>
                  </div>
                </div>

                {order.notes && (
                  <div className="bg-muted/30 rounded-lg border p-3">
                    <p className="text-muted-foreground text-sm">Observações</p>
                    <p className="text-sm">{order.notes}</p>
                  </div>
                )}
              </div>

              {/* Total */}
              <div className="bg-muted/30 flex items-center justify-between rounded-lg border p-3">
                <span className="font-medium">Total do Pedido</span>
                <span className="text-xl font-bold">{formatPrice(order.total)}</span>
              </div>

              {/* Metadata */}
              <div className="text-muted-foreground text-xs">
                <p>Criado em: {formatDateTime(order.created_at)}</p>
                <p>Atualizado em: {formatDateTime(order.updated_at)}</p>
              </div>
            </div>
          )}

          {activeTab === 'products' && (
            <div>
              {order.items && order.items.length > 0 ? (
                <Table>
                  <TableHeader>
                    <TableRow>
                      <TableHead>Produto</TableHead>
                      <TableHead className="text-right">Qtd</TableHead>
                      <TableHead className="text-right">Preço Un.</TableHead>
                      <TableHead className="text-right">Total</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {order.items.map((item) => (
                      <TableRow key={item.id}>
                        <TableCell>
                          <div className="flex items-center gap-2">
                            <Package className="text-muted-foreground h-4 w-4" />
                            <div>
                              <p className="font-medium">{item.product?.name}</p>
                              <p className="text-muted-foreground text-xs">{item.product?.sku}</p>
                            </div>
                          </div>
                        </TableCell>
                        <TableCell className="text-right">{item.quantity}</TableCell>
                        <TableCell className="text-right">{formatPrice(item.unit_price)}</TableCell>
                        <TableCell className="text-right font-medium">
                          {formatPrice(item.total_price)}
                        </TableCell>
                      </TableRow>
                    ))}
                  </TableBody>
                </Table>
              ) : (
                <div className="flex flex-col items-center justify-center py-8 text-center">
                  <Package className="text-muted-foreground mb-2 h-8 w-8" />
                  <p className="text-muted-foreground">Nenhum produto no pedido</p>
                </div>
              )}
            </div>
          )}

          {activeTab === 'history' && (
            <div className="flex flex-col items-center justify-center py-8 text-center">
              <p className="text-muted-foreground">Histórico em desenvolvimento</p>
              <p className="text-muted-foreground text-sm">
                Em breve você poderá ver todas as alterações do pedido
              </p>
            </div>
          )}
        </div>

        {/* Footer */}
        <div className="flex justify-end gap-2 border-t pt-4">
          <Button variant="outline" onClick={() => onOpenChange(false)}>
            Fechar
          </Button>
        </div>
      </DialogContent>
    </Dialog>
  );
}
