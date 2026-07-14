'use client';

import * as React from 'react';
import { X, Search } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { SearchableSelect } from './searchable-select';
import { cn } from '@/lib/utils';
import { ORDER_STATUS_CONFIG, ORDER_STATUSES, type OrderStatus } from './types';
import { mockOperators, mockSellers } from './mock-data';

interface FilterBarProps {
  filters: {
    search: string;
    operador: string;
    vendedor: string;
    status: OrderStatus[];
    dataInicio: string;
    dataFim: string;
  };
  onFilterChange: (filters: FilterBarProps['filters']) => void;
  className?: string;
}

export function FilterBar({ filters, onFilterChange, className }: FilterBarProps) {
  const operatorOptions = [
    { value: '', label: 'Todos' },
    ...mockOperators.map((op) => ({ value: op.id, label: op.nome })),
  ];

  const sellerOptions = [
    { value: '', label: 'Todos' },
    ...mockSellers.map((sel) => ({ value: sel.id, label: sel.nome })),
  ];

  const handleSearchChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    onFilterChange({ ...filters, search: e.target.value });
  };

  const handleOperadorChange = (value: string) => {
    onFilterChange({ ...filters, operador: value });
  };

  const handleVendedorChange = (value: string) => {
    onFilterChange({ ...filters, vendedor: value });
  };

  const handleStatusToggle = (status: OrderStatus) => {
    const newStatuses = filters.status.includes(status)
      ? filters.status.filter((s) => s !== status)
      : [...filters.status, status];
    onFilterChange({ ...filters, status: newStatuses });
  };

  const handleDateChange = (field: 'dataInicio' | 'dataFim', value: string) => {
    onFilterChange({ ...filters, [field]: value });
  };

  const handleClearFilters = () => {
    onFilterChange({
      search: '',
      operador: '',
      vendedor: '',
      status: [],
      dataInicio: '',
      dataFim: '',
    });
  };

  const hasFilters =
    filters.search ||
    filters.operador ||
    filters.vendedor ||
    filters.status.length > 0 ||
    filters.dataInicio ||
    filters.dataFim;

  return (
    <div className={cn('space-y-3', className)}>
      {/* Search */}
      <div className="relative">
        <Search className="text-muted-foreground absolute top-1/2 left-3 h-4 w-4 -translate-y-1/2" />
        <input
          type="search"
          placeholder="Buscar por ID do pedido, cliente ou vendedor..."
          value={filters.search}
          onChange={handleSearchChange}
          className="border-input bg-background placeholder:text-muted-foreground focus:ring-ring h-10 w-full rounded-lg border py-2 pr-4 pl-10 text-sm focus:ring-2 focus:outline-none"
        />
        {filters.search && (
          <button
            type="button"
            onClick={() => onFilterChange({ ...filters, search: '' })}
            className="text-muted-foreground hover:text-foreground absolute top-1/2 right-3 -translate-y-1/2"
            aria-label="Limpar busca"
          >
            <X className="h-4 w-4" />
          </button>
        )}
      </div>

      <div className="flex flex-wrap items-end gap-3">
        {/* Operador */}
        <div className="flex min-w-48 flex-col gap-1">
          <span id="operador-label" className="text-muted-foreground text-xs font-medium">
            Operador
          </span>
          <SearchableSelect
            options={operatorOptions}
            value={filters.operador}
            onChange={handleOperadorChange}
            placeholder="Todos"
            searchPlaceholder="Buscar operador..."
            aria-labelledby="operador-label"
          />
        </div>

        {/* Vendedor */}
        <div className="flex min-w-48 flex-col gap-1">
          <span id="vendedor-label" className="text-muted-foreground text-xs font-medium">
            Vendedor
          </span>
          <SearchableSelect
            options={sellerOptions}
            value={filters.vendedor}
            onChange={handleVendedorChange}
            placeholder="Todos"
            searchPlaceholder="Buscar vendedor..."
            aria-labelledby="vendedor-label"
          />
        </div>

        {/* Data Início */}
        <div className="flex flex-col gap-1">
          <label htmlFor="data-inicio" className="text-muted-foreground text-xs font-medium">
            Data Início
          </label>
          <input
            id="data-inicio"
            type="date"
            value={filters.dataInicio}
            onChange={(e) => handleDateChange('dataInicio', e.target.value)}
            className="border-input bg-background h-10 rounded-md border px-3 text-sm"
          />
        </div>

        {/* Data Fim */}
        <div className="flex flex-col gap-1">
          <label htmlFor="data-fim" className="text-muted-foreground text-xs font-medium">
            Data Fim
          </label>
          <input
            id="data-fim"
            type="date"
            value={filters.dataFim}
            onChange={(e) => handleDateChange('dataFim', e.target.value)}
            className="border-input bg-background h-10 rounded-md border px-3 text-sm"
          />
        </div>

        {hasFilters && (
          <Button variant="ghost" size="sm" onClick={handleClearFilters} className="h-10">
            <X className="mr-1 h-4 w-4" />
            Limpar
          </Button>
        )}
      </div>

      {/* Status chips */}
      <div className="flex flex-wrap gap-2">
        {ORDER_STATUSES.map((status) => {
          const config = ORDER_STATUS_CONFIG[status];
          const isActive = filters.status.includes(status);
          return (
            <button
              key={status}
              onClick={() => handleStatusToggle(status)}
              className={cn(
                'transition-opacity',
                !isActive && filters.status.length > 0 && 'opacity-40'
              )}
            >
              <Badge variant={config.variant} strong={isActive}>
                {config.label}
              </Badge>
            </button>
          );
        })}
      </div>
    </div>
  );
}
