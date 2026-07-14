'use client';

import * as React from 'react';
import { Plus, Search, MoreHorizontal, Edit2, Trash2 } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu';
import { EntityModal } from '@/components/features/oms/entity-modal';
import { SearchableSelect } from '@/components/features/oms/searchable-select';
import { mockClients } from '@/components/features/oms/mock-data';
import type { Client } from '@/components/features/oms/types';

const clientFields = [
  {
    name: 'nome',
    label: 'Nome',
    type: 'text' as const,
    placeholder: 'Nome do cliente',
    required: true,
  },
  {
    name: 'email',
    label: 'Email',
    type: 'email' as const,
    placeholder: 'email@exemplo.com',
    required: true,
  },
  {
    name: 'telefone',
    label: 'Telefone',
    type: 'tel' as const,
    placeholder: '(11) 99999-9999',
    required: true,
  },
  {
    name: 'cidade',
    label: 'Cidade',
    type: 'text' as const,
    placeholder: 'São Paulo',
    required: true,
  },
  {
    name: 'status',
    label: 'Status',
    type: 'select' as const,
    required: true,
    options: [
      { value: 'ativo', label: 'Ativo' },
      { value: 'inativo', label: 'Inativo' },
    ],
  },
];

const statusOptions = [
  { value: '', label: 'Todos os status' },
  { value: 'ativo', label: 'Ativo' },
  { value: 'inativo', label: 'Inativo' },
];

function formatDate(dateString: string): string {
  return new Intl.DateTimeFormat('pt-BR', {
    day: '2-digit',
    month: '2-digit',
    year: 'numeric',
  }).format(new Date(dateString));
}

export default function ClientsPage() {
  const [clients, setClients] = React.useState<Client[]>(mockClients);
  const [search, setSearch] = React.useState('');
  const [statusFilter, setStatusFilter] = React.useState<string>('');
  const [isModalOpen, setIsModalOpen] = React.useState(false);
  const [editingClient, setEditingClient] = React.useState<Client | null>(null);

  const filteredClients = React.useMemo(() => {
    return clients.filter((client) => {
      const matchesSearch =
        client.nome.toLowerCase().includes(search.toLowerCase()) ||
        client.email.toLowerCase().includes(search.toLowerCase()) ||
        client.cidade.toLowerCase().includes(search.toLowerCase());

      const matchesStatus = !statusFilter || client.status === statusFilter;

      return matchesSearch && matchesStatus;
    });
  }, [clients, search, statusFilter]);

  const handleCreateClient = () => {
    setEditingClient(null);
    setIsModalOpen(true);
  };

  const handleEditClient = (client: Client) => {
    setEditingClient(client);
    setIsModalOpen(true);
  };

  const handleDeleteClient = (clientId: string) => {
    setClients((prev) => prev.filter((c) => c.id !== clientId));
  };

  const handleSaveClient = (data: Record<string, string>) => {
    if (editingClient) {
      // Edit existing
      setClients((prev) =>
        prev.map((c) =>
          c.id === editingClient.id
            ? { ...c, ...data, status: data.status as 'ativo' | 'inativo' }
            : c
        )
      );
    } else {
      // Create new
      const newClient: Client = {
        id: `cli${Date.now()}`,
        nome: data.nome,
        email: data.email,
        telefone: data.telefone,
        cidade: data.cidade,
        status: data.status as 'ativo' | 'inativo',
        createdAt: new Date().toISOString(),
      };
      setClients((prev) => [newClient, ...prev]);
    }
    setIsModalOpen(false);
    setEditingClient(null);
  };

  return (
    <div className="p-4 lg:p-6">
      {/* Header */}
      <div className="mb-6 flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="text-foreground text-2xl font-bold">Clientes</h1>
          <p className="text-muted-foreground text-sm">
            {filteredClients.length} cliente{filteredClients.length !== 1 ? 's' : ''}
          </p>
        </div>
        <Button onClick={handleCreateClient}>
          <Plus className="mr-1 h-4 w-4" />
          Novo Cliente
        </Button>
      </div>

      {/* Filters */}
      <div className="mb-4 flex flex-col gap-3 sm:flex-row">
        <div className="relative flex-1">
          <Search className="text-muted-foreground absolute top-1/2 left-3 h-4 w-4 -translate-y-1/2" />
          <input
            type="search"
            placeholder="Buscar por nome, email ou cidade..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="border-input bg-background placeholder:text-muted-foreground focus:ring-ring h-10 w-full rounded-lg border py-2 pr-4 pl-10 text-sm focus:ring-2 focus:outline-none"
          />
        </div>
        <SearchableSelect
          options={statusOptions}
          value={statusFilter}
          onChange={setStatusFilter}
          placeholder="Todos os status"
          searchPlaceholder="Buscar status..."
          className="min-w-40"
        />
      </div>

      {/* Table */}
      <div className="bg-card border-border overflow-hidden rounded-lg border shadow-sm">
        {/* Desktop Table */}
        <div className="hidden overflow-x-auto lg:block">
          <table className="w-full">
            <thead className="bg-muted/50 border-border border-b">
              <tr>
                <th className="text-muted-foreground px-4 py-3 text-left text-xs font-medium tracking-wider uppercase">
                  Nome
                </th>
                <th className="text-muted-foreground px-4 py-3 text-left text-xs font-medium tracking-wider uppercase">
                  Email
                </th>
                <th className="text-muted-foreground px-4 py-3 text-left text-xs font-medium tracking-wider uppercase">
                  Telefone
                </th>
                <th className="text-muted-foreground px-4 py-3 text-left text-xs font-medium tracking-wider uppercase">
                  Cidade
                </th>
                <th className="text-muted-foreground px-4 py-3 text-left text-xs font-medium tracking-wider uppercase">
                  Status
                </th>
                <th className="text-muted-foreground px-4 py-3 text-left text-xs font-medium tracking-wider uppercase">
                  Criado em
                </th>
                <th className="text-muted-foreground px-4 py-3 text-center text-xs font-medium tracking-wider uppercase">
                  Ações
                </th>
              </tr>
            </thead>
            <tbody className="divide-border divide-y">
              {filteredClients.map((client) => (
                <tr
                  key={client.id}
                  className="hover:bg-muted/30 cursor-pointer transition-colors"
                  onClick={() => handleEditClient(client)}
                >
                  <td className="px-4 py-3">
                    <span className="text-foreground font-medium">{client.nome}</span>
                  </td>
                  <td className="text-muted-foreground px-4 py-3 text-sm">{client.email}</td>
                  <td className="text-muted-foreground px-4 py-3 text-sm">{client.telefone}</td>
                  <td className="text-muted-foreground px-4 py-3 text-sm">{client.cidade}</td>
                  <td className="px-4 py-3">
                    <Badge
                      variant={client.status === 'ativo' ? 'success' : 'default'}
                      strong={false}
                    >
                      {client.status === 'ativo' ? 'Ativo' : 'Inativo'}
                    </Badge>
                  </td>
                  <td className="text-muted-foreground px-4 py-3 text-sm">
                    {formatDate(client.createdAt)}
                  </td>
                  <td className="px-4 py-3 text-center" onClick={(e) => e.stopPropagation()}>
                    <DropdownMenu>
                      <DropdownMenuTrigger asChild>
                        <Button variant="ghost" size="icon" aria-label="Ações">
                          <MoreHorizontal className="h-4 w-4" />
                        </Button>
                      </DropdownMenuTrigger>
                      <DropdownMenuContent align="end">
                        <DropdownMenuItem onClick={() => handleEditClient(client)}>
                          <Edit2 className="mr-2 h-4 w-4" />
                          Editar
                        </DropdownMenuItem>
                        <DropdownMenuItem
                          className="text-badge-critical-text"
                          onClick={() => handleDeleteClient(client.id)}
                        >
                          <Trash2 className="mr-2 h-4 w-4" />
                          Excluir
                        </DropdownMenuItem>
                      </DropdownMenuContent>
                    </DropdownMenu>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        {/* Mobile Cards */}
        <div className="divide-border divide-y lg:hidden">
          {filteredClients.map((client) => (
            <div
              key={client.id}
              role="button"
              tabIndex={0}
              className="active:bg-muted/30 focus:ring-ring cursor-pointer p-4 focus:ring-2 focus:outline-none"
              onClick={() => handleEditClient(client)}
              onKeyDown={(e) => {
                if (e.key === 'Enter' || e.key === ' ') {
                  e.preventDefault();
                  handleEditClient(client);
                }
              }}
              aria-label={`Cliente ${client.nome}`}
            >
              <div className="mb-2 flex items-start justify-between">
                <div>
                  <span className="text-foreground font-medium">{client.nome}</span>
                  <Badge
                    variant={client.status === 'ativo' ? 'success' : 'default'}
                    strong={false}
                    className="ml-2"
                  >
                    {client.status === 'ativo' ? 'Ativo' : 'Inativo'}
                  </Badge>
                </div>
              </div>
              <p className="text-muted-foreground text-sm">{client.email}</p>
              <p className="text-muted-foreground text-sm">{client.telefone}</p>
              <p className="text-muted-foreground text-xs">{client.cidade}</p>
            </div>
          ))}
        </div>

        {filteredClients.length === 0 && (
          <div className="text-muted-foreground p-8 text-center">
            <p>Nenhum cliente encontrado</p>
          </div>
        )}
      </div>

      {/* Modal */}
      <EntityModal
        title="Cliente"
        isOpen={isModalOpen}
        onClose={() => {
          setIsModalOpen(false);
          setEditingClient(null);
        }}
        onSave={handleSaveClient}
        fields={clientFields}
        initialData={
          editingClient
            ? {
                nome: editingClient.nome,
                email: editingClient.email,
                telefone: editingClient.telefone,
                cidade: editingClient.cidade,
                status: editingClient.status,
              }
            : {}
        }
        isEditing={!!editingClient}
      />
    </div>
  );
}
