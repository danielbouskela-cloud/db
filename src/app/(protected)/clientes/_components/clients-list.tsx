'use client';

import * as React from 'react';
import Link from 'next/link';
import { Search, Building2, Mail, Phone, MapPin, Plus } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';

interface Client {
  id: string;
  name: string;
  email: string;
  phone: string | null;
  cnpj: string | null;
  address: string | null;
  city: string | null;
  state: string | null;
  active: boolean;
  created_at: string;
}

interface ClientsListProps {
  initialClients: Client[];
}

export function ClientsList({ initialClients }: ClientsListProps) {
  const [searchQuery, setSearchQuery] = React.useState('');
  const [stateFilter, setStateFilter] = React.useState<string | 'all'>('all');

  const states = React.useMemo(() => {
    const sts = new Set(initialClients.map((c) => c.state).filter(Boolean));
    return Array.from(sts).sort() as string[];
  }, [initialClients]);

  const filteredClients = React.useMemo(() => {
    return initialClients.filter((client) => {
      if (stateFilter !== 'all' && client.state !== stateFilter) return false;
      if (searchQuery) {
        const query = searchQuery.toLowerCase();
        return (
          client.name.toLowerCase().includes(query) ||
          client.email.toLowerCase().includes(query) ||
          client.cnpj?.toLowerCase().includes(query) ||
          client.city?.toLowerCase().includes(query)
        );
      }
      return true;
    });
  }, [initialClients, stateFilter, searchQuery]);

  return (
    <>
      {/* Search & Filters */}
      <div className="bg-card border-border mb-6 rounded-lg border p-4 shadow-sm">
        <div className="flex flex-col gap-4 sm:flex-row">
          <div className="relative flex-1">
            <Search className="text-muted-foreground absolute top-1/2 left-3 h-4 w-4 -translate-y-1/2" />
            <input
              type="text"
              placeholder="Buscar por nome, email, CNPJ ou cidade..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="border-border bg-background text-foreground placeholder:text-muted-foreground focus:ring-ring w-full rounded-lg border py-2 pr-4 pl-10 focus:ring-2 focus:outline-none"
            />
          </div>
          <select
            value={stateFilter}
            onChange={(e) => setStateFilter(e.target.value)}
            className="border-border bg-background text-foreground focus:ring-ring rounded-lg border px-4 py-2 focus:ring-2 focus:outline-none"
          >
            <option value="all">Todos estados</option>
            {states.map((state) => (
              <option key={state} value={state}>
                {state}
              </option>
            ))}
          </select>
          <Button disabled>
            <Plus className="mr-2 h-4 w-4" />
            Novo Cliente
          </Button>
        </div>
      </div>

      {/* Clients Grid */}
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {filteredClients.map((client) => (
          <Link
            key={client.id}
            href={`/clientes/${client.id}`}
            className="bg-card border-border hover:border-muted-foreground/50 rounded-xl border p-5 shadow-sm transition-all hover:shadow-md"
          >
            <div className="mb-4 flex items-start justify-between">
              <div className="bg-badge-success-bg flex h-12 w-12 items-center justify-center rounded-lg">
                <Building2 className="text-badge-success-solid-bg h-6 w-6" />
              </div>
              {client.state && (
                <Badge variant="default" strong={false}>
                  {client.state}
                </Badge>
              )}
            </div>

            <h3 className="text-foreground mb-1 truncate font-semibold">{client.name}</h3>
            {client.city && <p className="text-muted-foreground mb-3 text-sm">{client.city}</p>}

            <div className="text-muted-foreground space-y-2 text-sm">
              <div className="flex items-center gap-2">
                <Mail className="h-4 w-4 shrink-0" />
                <span className="truncate">{client.email}</span>
              </div>
              {client.phone && (
                <div className="flex items-center gap-2">
                  <Phone className="h-4 w-4 shrink-0" />
                  <span>{client.phone}</span>
                </div>
              )}
              {client.address && (
                <div className="flex items-center gap-2">
                  <MapPin className="h-4 w-4 shrink-0" />
                  <span className="truncate">{client.address}</span>
                </div>
              )}
            </div>
          </Link>
        ))}
      </div>

      {filteredClients.length === 0 && (
        <div className="bg-card border-border rounded-xl border p-12 text-center">
          <Building2 className="text-muted-foreground mx-auto mb-4 h-12 w-12" />
          <p className="text-muted-foreground">Nenhum cliente encontrado</p>
        </div>
      )}
    </>
  );
}
