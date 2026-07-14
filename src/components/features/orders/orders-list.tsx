'use client';

import * as React from 'react';
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table';
import { Badge } from '@/components/ui/badge';
import type { Order } from '@/types/orders';
import { ORDER_STATUS_CONFIG } from '@/types/orders';

interface OrdersListProps {
  orders: Order[];
  onSelect: (order: Order) => void;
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

export function OrdersList({ orders, onSelect }: OrdersListProps) {
  if (orders.length === 0) {
    return (
      <div className="flex flex-col items-center justify-center py-12 text-center">
        <p className="text-muted-foreground">Nenhum pedido encontrado</p>
        <p className="text-muted-foreground text-sm">
          Clique em &quot;+ Novo Pedido&quot; para criar
        </p>
      </div>
    );
  }

  return (
    <div className="rounded-lg border">
      <Table>
        <TableHeader>
          <TableRow>
            <TableHead className="whitespace-nowrap">Pedido</TableHead>
            <TableHead>Cliente</TableHead>
            <TableHead>Vendedor</TableHead>
            <TableHead>Status</TableHead>
            <TableHead className="text-right">Valor</TableHead>
            <TableHead>Entrega</TableHead>
          </TableRow>
        </TableHeader>
        <TableBody>
          {orders.map((order) => {
            const statusConfig = ORDER_STATUS_CONFIG[order.status];
            return (
              <TableRow
                key={order.id}
                className="hover:bg-muted/50 cursor-pointer"
                onClick={() => onSelect(order)}
              >
                <TableCell className="font-mono font-medium whitespace-nowrap">
                  {order.code}
                </TableCell>
                <TableCell className="max-w-[150px] truncate">
                  {order.client?.name || '—'}
                </TableCell>
                <TableCell className="max-w-[150px] truncate">
                  {order.seller?.name || '—'}
                </TableCell>
                <TableCell>
                  <Badge variant={statusConfig.variant} strong={false}>
                    {statusConfig.label}
                  </Badge>
                </TableCell>
                <TableCell className="text-right font-medium">{formatPrice(order.total)}</TableCell>
                <TableCell>{formatDate(order.delivery_date)}</TableCell>
              </TableRow>
            );
          })}
        </TableBody>
      </Table>
    </div>
  );
}
