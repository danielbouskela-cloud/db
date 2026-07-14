'use client';

import * as React from 'react';
import {
  Search,
  Filter,
  ChevronDown,
  History,
  User,
  ShoppingCart,
  Package,
  Store,
  Building2,
  Clock,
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

const ENTITY_CONFIG = {
  order: { label: 'Pedido', icon: ShoppingCart, color: 'bg-btn-primary-bg/10 text-btn-primary-bg' },
  client: {
    label: 'Cliente',
    icon: Building2,
    color: 'bg-badge-success-bg text-badge-success-solid-bg',
  },
  seller: {
    label: 'Vendedor',
    icon: Store,
    color: 'bg-badge-warning-bg text-badge-warning-solid-bg',
  },
  product: { label: 'Produto', icon: Package, color: 'bg-badge-info-bg text-badge-info-solid-bg' },
  user: { label: 'Usuário', icon: User, color: 'bg-badge-magic-bg text-badge-magic-solid-bg' },
};

const ACTION_LABELS = {
  create: 'criou',
  update: 'atualizou',
  delete: 'excluiu',
  status_change: 'alterou status de',
};

const ORDER_STATUS_LABELS: Record<string, string> = {
  not_started: 'Não iniciado',
  in_progress: 'Em andamento',
  confirmed_by_seller: 'Confirmado pelo vendedor',
  in_delivery: 'Em rota de entrega',
  delivered: 'Entregue',
  canceled: 'Cancelado',
};

type EntityType = 'order' | 'client' | 'seller' | 'product' | 'user';
type ActionType = 'create' | 'update' | 'delete' | 'status_change';

interface AuditLog {
  id: string;
  entity_type: EntityType;
  entity_id: string;
  action: ActionType;
  user_id: string | null;
  changes: Record<string, { from: unknown; to: unknown }>;
  created_at: string;
  user: {
    display_name: string | null;
    initials: string | null;
    email: string | null;
  } | null;
}

interface AuditListProps {
  initialLogs: AuditLog[];
}

function formatDateTime(dateString: string): string {
  return new Intl.DateTimeFormat('pt-BR', {
    day: '2-digit',
    month: '2-digit',
    year: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
  }).format(new Date(dateString));
}

export function AuditList({ initialLogs }: AuditListProps) {
  const [searchQuery, setSearchQuery] = React.useState('');
  const [entityFilter, setEntityFilter] = React.useState<EntityType | 'all'>('all');
  const [actionFilter, setActionFilter] = React.useState<ActionType | 'all'>('all');

  const filteredLogs = React.useMemo(() => {
    return initialLogs.filter((log) => {
      if (entityFilter !== 'all' && log.entity_type !== entityFilter) return false;
      if (actionFilter !== 'all' && log.action !== actionFilter) return false;
      if (searchQuery) {
        const query = searchQuery.toLowerCase();
        const matchesUser =
          log.user?.display_name?.toLowerCase().includes(query) ||
          log.user?.email?.toLowerCase().includes(query);
        if (!matchesUser) return false;
      }
      return true;
    });
  }, [initialLogs, entityFilter, actionFilter, searchQuery]);

  const renderChanges = (log: AuditLog) => {
    if (!log.changes || Object.keys(log.changes).length === 0) return null;

    return (
      <div className="mt-2 space-y-1">
        {Object.entries(log.changes).map(([key, value]) => {
          if (key === 'status' && log.entity_type === 'order') {
            const fromLabel = ORDER_STATUS_LABELS[String(value.from)] || String(value.from);
            const toLabel = ORDER_STATUS_LABELS[String(value.to)] || String(value.to);
            return (
              <div key={key} className="flex flex-wrap items-center gap-2">
                <Badge variant="default" strong={false}>
                  {fromLabel}
                </Badge>
                <span className="text-muted-foreground">→</span>
                <Badge variant="info" strong={false}>
                  {toLabel}
                </Badge>
              </div>
            );
          }

          return (
            <p key={key} className="text-muted-foreground text-xs">
              <span className="font-medium">{key}:</span> {String(value.from)} → {String(value.to)}
            </p>
          );
        })}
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
              placeholder="Buscar por usuário..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="border-border bg-background text-foreground placeholder:text-muted-foreground focus:ring-ring w-full rounded-lg border py-2 pr-4 pl-10 focus:ring-2 focus:outline-none"
            />
          </div>

          {/* Entity filter */}
          <DropdownMenu>
            <DropdownMenuTrigger asChild>
              <Button variant="outline" className="min-w-40 justify-between">
                <span className="flex items-center gap-2">
                  <Filter className="h-4 w-4" />
                  {entityFilter === 'all' ? 'Entidade' : ENTITY_CONFIG[entityFilter].label}
                </span>
                <ChevronDown className="h-4 w-4" />
              </Button>
            </DropdownMenuTrigger>
            <DropdownMenuContent align="end" className="w-56">
              <DropdownMenuLabel>Filtrar por entidade</DropdownMenuLabel>
              <DropdownMenuSeparator />
              <DropdownMenuItem onClick={() => setEntityFilter('all')}>
                Todas as entidades
              </DropdownMenuItem>
              {Object.entries(ENTITY_CONFIG).map(([key, config]) => (
                <DropdownMenuItem key={key} onClick={() => setEntityFilter(key as EntityType)}>
                  <config.icon className="mr-2 h-4 w-4" />
                  {config.label}
                </DropdownMenuItem>
              ))}
            </DropdownMenuContent>
          </DropdownMenu>

          {/* Action filter */}
          <DropdownMenu>
            <DropdownMenuTrigger asChild>
              <Button variant="outline" className="min-w-40 justify-between">
                <span className="flex items-center gap-2">
                  <Filter className="h-4 w-4" />
                  {actionFilter === 'all'
                    ? 'Ação'
                    : actionFilter === 'status_change'
                      ? 'Alterou status'
                      : actionFilter.charAt(0).toUpperCase() + actionFilter.slice(1)}
                </span>
                <ChevronDown className="h-4 w-4" />
              </Button>
            </DropdownMenuTrigger>
            <DropdownMenuContent align="end" className="w-56">
              <DropdownMenuLabel>Filtrar por ação</DropdownMenuLabel>
              <DropdownMenuSeparator />
              <DropdownMenuItem onClick={() => setActionFilter('all')}>
                Todas as ações
              </DropdownMenuItem>
              <DropdownMenuItem onClick={() => setActionFilter('create')}>Criação</DropdownMenuItem>
              <DropdownMenuItem onClick={() => setActionFilter('update')}>
                Atualização
              </DropdownMenuItem>
              <DropdownMenuItem onClick={() => setActionFilter('status_change')}>
                Alteração de status
              </DropdownMenuItem>
              <DropdownMenuItem onClick={() => setActionFilter('delete')}>
                Exclusão
              </DropdownMenuItem>
            </DropdownMenuContent>
          </DropdownMenu>
        </div>
      </div>

      {/* Stats */}
      <div className="mb-6 grid grid-cols-2 gap-4 sm:grid-cols-5">
        {Object.entries(ENTITY_CONFIG).map(([key, config]) => {
          const count = initialLogs.filter((e) => e.entity_type === key).length;
          return (
            <button
              key={key}
              onClick={() => setEntityFilter(entityFilter === key ? 'all' : (key as EntityType))}
              className={`bg-card cursor-pointer rounded-lg border p-4 shadow-sm transition-all ${
                entityFilter === key
                  ? 'border-btn-primary-bg ring-btn-primary-bg/20 ring-2'
                  : 'border-border hover:border-muted-foreground'
              }`}
            >
              <div className="flex items-center gap-3">
                <div className={`rounded-lg p-2 ${config.color}`}>
                  <config.icon className="h-4 w-4" />
                </div>
                <div className="text-left">
                  <p className="text-foreground text-2xl font-bold">{count}</p>
                  <p className="text-muted-foreground text-xs">{config.label}</p>
                </div>
              </div>
            </button>
          );
        })}
      </div>

      {/* Timeline */}
      <div className="bg-card border-border rounded-lg border shadow-sm">
        <div className="border-border flex items-center gap-2 border-b p-4">
          <History className="text-muted-foreground h-5 w-5" />
          <h2 className="text-foreground font-semibold">
            Linha do tempo ({filteredLogs.length} registros)
          </h2>
        </div>

        <div className="divide-border divide-y">
          {filteredLogs.map((log) => {
            const entityConfig = ENTITY_CONFIG[log.entity_type];
            const EntityIcon = entityConfig?.icon || User;

            return (
              <div key={log.id} className="hover:bg-muted/30 p-4 transition-colors">
                <div className="flex items-start gap-4">
                  {/* User avatar */}
                  <div className="bg-badge-info-bg text-badge-info-text flex h-10 w-10 shrink-0 items-center justify-center rounded-full text-sm font-semibold">
                    {log.user?.initials || '??'}
                  </div>

                  {/* Content */}
                  <div className="min-w-0 flex-1">
                    <div className="flex flex-wrap items-center gap-2">
                      <span className="text-foreground font-semibold">
                        {log.user?.display_name || 'Sistema'}
                      </span>
                      <span className="text-muted-foreground">{ACTION_LABELS[log.action]}</span>
                      <Badge variant="default" strong={false}>
                        <EntityIcon className="mr-1 h-3 w-3" />
                        {entityConfig?.label || log.entity_type}
                      </Badge>
                    </div>

                    {/* Changes */}
                    {renderChanges(log)}

                    {/* Timestamp */}
                    <div className="text-muted-foreground mt-2 flex items-center gap-1 text-xs">
                      <Clock className="h-3 w-3" />
                      {formatDateTime(log.created_at)}
                    </div>
                  </div>
                </div>
              </div>
            );
          })}
        </div>

        {filteredLogs.length === 0 && (
          <div className="p-12 text-center">
            <History className="text-muted-foreground mx-auto mb-4 h-12 w-12" />
            <p className="text-muted-foreground">Nenhum registro de auditoria encontrado</p>
          </div>
        )}
      </div>
    </>
  );
}
