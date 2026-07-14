'use client';

import * as React from 'react';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Modal } from '@/components/ui/modal';
import {
  Search,
  Plus,
  Building2,
  Phone,
  Mail,
  MapPin,
  Edit2,
  Trash2,
  Eye,
  ChevronLeft,
  ChevronRight,
  FileText,
} from 'lucide-react';

// Mock data
interface Client {
  id: string;
  name: string;
  tradeName: string;
  cnpj: string;
  email: string;
  phone: string;
  address: string;
  city: string;
  state: string;
  status: 'active' | 'inactive';
  createdAt: string;
  ordersCount: number;
  totalSpent: number;
}

const MOCK_CLIENTS: Client[] = [
  {
    id: '1',
    name: 'Restaurante Sabor & Arte Ltda',
    tradeName: 'Restaurante Sabor & Arte',
    cnpj: '12.345.678/0001-90',
    email: 'contato@saborarte.com.br',
    phone: '(11) 99999-1234',
    address: 'Rua das Flores, 123',
    city: 'São Paulo',
    state: 'SP',
    status: 'active',
    createdAt: '2024-01-15',
    ordersCount: 47,
    totalSpent: 125000,
  },
  {
    id: '2',
    name: 'Padaria Central Eireli',
    tradeName: 'Padaria Central',
    cnpj: '23.456.789/0001-01',
    email: 'compras@padariacentral.com.br',
    phone: '(11) 98888-5678',
    address: 'Av. Brasil, 456',
    city: 'São Paulo',
    state: 'SP',
    status: 'active',
    createdAt: '2024-02-20',
    ordersCount: 32,
    totalSpent: 89000,
  },
  {
    id: '3',
    name: 'Bar do João ME',
    tradeName: 'Bar do João',
    cnpj: '34.567.890/0001-12',
    email: 'joao@bardojoao.com.br',
    phone: '(11) 97777-9012',
    address: 'Rua Augusta, 789',
    city: 'São Paulo',
    state: 'SP',
    status: 'active',
    createdAt: '2024-03-10',
    ordersCount: 18,
    totalSpent: 45000,
  },
  {
    id: '4',
    name: 'Lanchonete Express Ltda',
    tradeName: 'Lanchonete Express',
    cnpj: '45.678.901/0001-23',
    email: 'contato@expresslanches.com.br',
    phone: '(11) 96666-3456',
    address: 'Rua Vergueiro, 321',
    city: 'São Paulo',
    state: 'SP',
    status: 'inactive',
    createdAt: '2024-04-05',
    ordersCount: 8,
    totalSpent: 12000,
  },
  {
    id: '5',
    name: 'Café Aroma Gourmet Ltda',
    tradeName: 'Café Aroma',
    cnpj: '56.789.012/0001-34',
    email: 'pedidos@cafearoma.com.br',
    phone: '(11) 95555-7890',
    address: 'Av. Paulista, 1000',
    city: 'São Paulo',
    state: 'SP',
    status: 'active',
    createdAt: '2024-05-01',
    ordersCount: 56,
    totalSpent: 198000,
  },
  {
    id: '6',
    name: 'Pizzaria Napoli SA',
    tradeName: 'Pizzaria Napoli',
    cnpj: '67.890.123/0001-45',
    email: 'suprimentos@napoli.com.br',
    phone: '(11) 94444-1234',
    address: 'Rua Oscar Freire, 567',
    city: 'São Paulo',
    state: 'SP',
    status: 'active',
    createdAt: '2024-06-15',
    ordersCount: 29,
    totalSpent: 76000,
  },
];

// Format currency
function formatCurrency(value: number): string {
  return new Intl.NumberFormat('pt-BR', {
    style: 'currency',
    currency: 'BRL',
  }).format(value);
}

// Client Form Modal
function ClientFormModal({
  isOpen,
  onClose,
  client,
}: {
  isOpen: boolean;
  onClose: () => void;
  client?: Client | null;
}) {
  const isEditing = !!client;

  return (
    <Modal
      isOpen={isOpen}
      onClose={onClose}
      title={isEditing ? 'Editar Cliente' : 'Novo Cliente'}
      className="md:w-[600px]"
      primaryAction={{
        label: isEditing ? 'Salvar' : 'Criar',
        onClick: onClose,
      }}
      secondaryAction={{
        label: 'Cancelar',
        onClick: onClose,
      }}
    >
      <form className="space-y-4">
        <div className="grid gap-4 md:grid-cols-2">
          <div className="md:col-span-2">
            <label htmlFor="corporate-name" className="text-foreground mb-1.5 block text-sm font-medium">
              Razão Social <span className="text-destructive">*</span>
            </label>
            <input
              id="corporate-name"
              type="text"
              defaultValue={client?.name}
              className="border-input bg-background placeholder:text-muted-foreground focus-visible:ring-ring h-10 w-full rounded-md border px-3 text-sm focus-visible:ring-1 focus-visible:outline-none"
              placeholder="Digite a razão social"
            />
          </div>

          <div>
            <label htmlFor="trade-name" className="text-foreground mb-1.5 block text-sm font-medium">
              Nome Fantasia <span className="text-destructive">*</span>
            </label>
            <input
              id="trade-name"
              type="text"
              defaultValue={client?.tradeName}
              className="border-input bg-background placeholder:text-muted-foreground focus-visible:ring-ring h-10 w-full rounded-md border px-3 text-sm focus-visible:ring-1 focus-visible:outline-none"
              placeholder="Digite o nome fantasia"
            />
          </div>

          <div>
            <label htmlFor="cnpj" className="text-foreground mb-1.5 block text-sm font-medium">
              CNPJ <span className="text-destructive">*</span>
            </label>
            <input
              id="cnpj"
              type="text"
              defaultValue={client?.cnpj}
              className="border-input bg-background placeholder:text-muted-foreground focus-visible:ring-ring h-10 w-full rounded-md border px-3 text-sm focus-visible:ring-1 focus-visible:outline-none"
              placeholder="00.000.000/0000-00"
            />
          </div>

          <div>
            <label htmlFor="email" className="text-foreground mb-1.5 block text-sm font-medium">
              Email <span className="text-destructive">*</span>
            </label>
            <input
              id="email"
              type="email"
              defaultValue={client?.email}
              className="border-input bg-background placeholder:text-muted-foreground focus-visible:ring-ring h-10 w-full rounded-md border px-3 text-sm focus-visible:ring-1 focus-visible:outline-none"
              placeholder="email@empresa.com.br"
            />
          </div>

          <div>
            <label htmlFor="phone" className="text-foreground mb-1.5 block text-sm font-medium">
              Telefone <span className="text-destructive">*</span>
            </label>
            <input
              id="phone"
              type="tel"
              defaultValue={client?.phone}
              className="border-input bg-background placeholder:text-muted-foreground focus-visible:ring-ring h-10 w-full rounded-md border px-3 text-sm focus-visible:ring-1 focus-visible:outline-none"
              placeholder="(00) 00000-0000"
            />
          </div>

          <div className="md:col-span-2">
            <label htmlFor="address" className="text-foreground mb-1.5 block text-sm font-medium">
              Endereço <span className="text-destructive">*</span>
            </label>
            <input
              id="address"
              type="text"
              defaultValue={client?.address}
              className="border-input bg-background placeholder:text-muted-foreground focus-visible:ring-ring h-10 w-full rounded-md border px-3 text-sm focus-visible:ring-1 focus-visible:outline-none"
              placeholder="Rua, número, complemento"
            />
          </div>

          <div>
            <label htmlFor="city" className="text-foreground mb-1.5 block text-sm font-medium">
              Cidade <span className="text-destructive">*</span>
            </label>
            <input
              id="city"
              type="text"
              defaultValue={client?.city}
              className="border-input bg-background placeholder:text-muted-foreground focus-visible:ring-ring h-10 w-full rounded-md border px-3 text-sm focus-visible:ring-1 focus-visible:outline-none"
              placeholder="São Paulo"
            />
          </div>

          <div>
            <label htmlFor="state" className="text-foreground mb-1.5 block text-sm font-medium">
              Estado <span className="text-destructive">*</span>
            </label>
            <select
              id="state"
              defaultValue={client?.state}
              className="border-input bg-background placeholder:text-muted-foreground focus-visible:ring-ring h-10 w-full rounded-md border px-3 text-sm focus-visible:ring-1 focus-visible:outline-none"
            >
              <option value="">Selecione</option>
              <option value="SP">São Paulo</option>
              <option value="RJ">Rio de Janeiro</option>
              <option value="MG">Minas Gerais</option>
            </select>
          </div>

          <div>
            <label htmlFor="status" className="text-foreground mb-1.5 block text-sm font-medium">Status</label>
            <select
              id="status"
              defaultValue={client?.status || 'active'}
              className="border-input bg-background placeholder:text-muted-foreground focus-visible:ring-ring h-10 w-full rounded-md border px-3 text-sm focus-visible:ring-1 focus-visible:outline-none"
            >
              <option value="active">Ativo</option>
              <option value="inactive">Inativo</option>
            </select>
          </div>
        </div>
      </form>
    </Modal>
  );
}

// Client Detail Modal
function ClientDetailModal({
  isOpen,
  onClose,
  client,
  onEdit,
}: {
  isOpen: boolean;
  onClose: () => void;
  client: Client | null;
  onEdit: () => void;
}) {
  if (!client) return null;

  return (
    <Modal
      isOpen={isOpen}
      onClose={onClose}
      title={client.tradeName}
      className="md:w-[600px]"
      primaryAction={{
        label: 'Editar',
        onClick: onEdit,
      }}
      secondaryAction={{
        label: 'Fechar',
        onClick: onClose,
      }}
    >
      <div className="space-y-6">
        {/* Status */}
        <div className="flex items-center justify-between">
          <Badge variant={client.status === 'active' ? 'success' : 'default'} strong={false}>
            {client.status === 'active' ? 'Ativo' : 'Inativo'}
          </Badge>
          <span className="text-muted-foreground text-sm">
            Cliente desde {new Date(client.createdAt).toLocaleDateString('pt-BR')}
          </span>
        </div>

        {/* Info Grid */}
        <div className="grid gap-4 md:grid-cols-2">
          <div className="space-y-1">
            <span className="text-muted-foreground text-xs font-medium tracking-wide uppercase">
              Razão Social
            </span>
            <p className="text-foreground">{client.name}</p>
          </div>

          <div className="space-y-1">
            <span className="text-muted-foreground text-xs font-medium tracking-wide uppercase">
              CNPJ
            </span>
            <p className="text-foreground font-mono">{client.cnpj}</p>
          </div>
        </div>

        {/* Contact */}
        <div className="space-y-3">
          <div className="flex items-center gap-3">
            <Mail className="text-muted-foreground h-4 w-4" />
            <span className="text-foreground">{client.email}</span>
          </div>
          <div className="flex items-center gap-3">
            <Phone className="text-muted-foreground h-4 w-4" />
            <span className="text-foreground">{client.phone}</span>
          </div>
          <div className="flex items-start gap-3">
            <MapPin className="text-muted-foreground mt-0.5 h-4 w-4" />
            <span className="text-foreground">
              {client.address}, {client.city} - {client.state}
            </span>
          </div>
        </div>

        {/* Stats */}
        <div className="border-border grid gap-4 border-t pt-4 md:grid-cols-2">
          <div className="bg-muted/50 rounded-lg p-4">
            <div className="flex items-center gap-2">
              <FileText className="text-muted-foreground h-4 w-4" />
              <span className="text-muted-foreground text-sm">Total de Pedidos</span>
            </div>
            <p className="text-foreground mt-2 text-2xl font-bold">{client.ordersCount}</p>
          </div>
          <div className="bg-muted/50 rounded-lg p-4">
            <div className="flex items-center gap-2">
              <Building2 className="text-muted-foreground h-4 w-4" />
              <span className="text-muted-foreground text-sm">Total Gasto</span>
            </div>
            <p className="text-foreground mt-2 text-2xl font-bold">
              {formatCurrency(client.totalSpent)}
            </p>
          </div>
        </div>
      </div>
    </Modal>
  );
}

export default function ClientsPage() {
  const [clients] = React.useState(MOCK_CLIENTS);
  const [search, setSearch] = React.useState('');
  const [formModal, setFormModal] = React.useState<{ open: boolean; client?: Client | null }>({
    open: false,
  });
  const [detailModal, setDetailModal] = React.useState<{ open: boolean; client: Client | null }>({
    open: false,
    client: null,
  });

  // Filter clients
  const filteredClients = React.useMemo(() => {
    if (!search) return clients;
    const searchLower = search.toLowerCase();
    return clients.filter(
      (client) =>
        client.name.toLowerCase().includes(searchLower) ||
        client.tradeName.toLowerCase().includes(searchLower) ||
        client.cnpj.includes(search)
    );
  }, [clients, search]);

  return (
    <div className="flex h-screen flex-col">
      {/* Header */}
      <div className="border-border bg-background flex flex-col gap-4 border-b p-6 lg:flex-row lg:items-center lg:justify-between">
        <div>
          <h1 className="text-foreground text-2xl font-bold">Clientes</h1>
          <p className="text-muted-foreground mt-1">Gerencie os clientes do marketplace</p>
        </div>
        <Button onClick={() => setFormModal({ open: true })}>
          <Plus className="mr-2 h-4 w-4" />
          Novo Cliente
        </Button>
      </div>

      {/* Search */}
      <div className="border-border bg-background border-b px-6 py-3">
        <div className="relative max-w-md">
          <Search className="text-muted-foreground pointer-events-none absolute top-1/2 left-3 h-4 w-4 -translate-y-1/2" />
          <input
            type="text"
            placeholder="Buscar por nome, CNPJ..."
            className="border-input bg-background placeholder:text-muted-foreground focus-visible:ring-ring h-9 w-full rounded-md border py-2 pr-3 pl-9 text-sm focus-visible:ring-1 focus-visible:outline-none"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
          />
        </div>
      </div>

      {/* Table */}
      <div className="flex-1 overflow-auto p-6">
        <div className="bg-card border-border overflow-hidden rounded-lg border shadow-sm">
          <table className="w-full">
            <thead className="bg-muted/50">
              <tr className="border-border border-b">
                <th className="text-muted-foreground px-4 py-3 text-left text-xs font-semibold tracking-wide uppercase">
                  Cliente
                </th>
                <th className="text-muted-foreground px-4 py-3 text-left text-xs font-semibold tracking-wide uppercase">
                  CNPJ
                </th>
                <th className="text-muted-foreground px-4 py-3 text-left text-xs font-semibold tracking-wide uppercase">
                  Contato
                </th>
                <th className="text-muted-foreground px-4 py-3 text-left text-xs font-semibold tracking-wide uppercase">
                  Localização
                </th>
                <th className="text-muted-foreground px-4 py-3 text-left text-xs font-semibold tracking-wide uppercase">
                  Status
                </th>
                <th className="text-muted-foreground px-4 py-3 text-right text-xs font-semibold tracking-wide uppercase">
                  Pedidos
                </th>
                <th className="text-muted-foreground px-4 py-3 text-right text-xs font-semibold tracking-wide uppercase">
                  Ações
                </th>
              </tr>
            </thead>
            <tbody>
              {filteredClients.map((client) => (
                <tr
                  key={client.id}
                  className="border-border hover:bg-muted/50 border-b transition-colors"
                >
                  <td className="px-4 py-3">
                    <div className="flex items-center gap-3">
                      <div className="bg-muted flex h-10 w-10 items-center justify-center rounded-full text-sm font-semibold">
                        {client.tradeName
                          .split(' ')
                          .map((w) => w[0])
                          .slice(0, 2)
                          .join('')}
                      </div>
                      <div>
                        <p className="text-foreground font-medium">{client.tradeName}</p>
                        <p className="text-muted-foreground text-sm">{client.name}</p>
                      </div>
                    </div>
                  </td>
                  <td className="text-foreground px-4 py-3 font-mono text-sm">{client.cnpj}</td>
                  <td className="px-4 py-3">
                    <div className="space-y-1">
                      <p className="text-foreground text-sm">{client.email}</p>
                      <p className="text-muted-foreground text-sm">{client.phone}</p>
                    </div>
                  </td>
                  <td className="text-foreground px-4 py-3 text-sm">
                    {client.city} - {client.state}
                  </td>
                  <td className="px-4 py-3">
                    <Badge
                      variant={client.status === 'active' ? 'success' : 'default'}
                      strong={false}
                    >
                      {client.status === 'active' ? 'Ativo' : 'Inativo'}
                    </Badge>
                  </td>
                  <td className="text-foreground px-4 py-3 text-right font-semibold">
                    {client.ordersCount}
                  </td>
                  <td className="px-4 py-3">
                    <div className="flex items-center justify-end gap-1">
                      <button
                        className="hover:bg-muted text-muted-foreground hover:text-foreground rounded p-1.5 transition-colors"
                        onClick={() => setDetailModal({ open: true, client })}
                        aria-label="Ver detalhes"
                      >
                        <Eye className="h-4 w-4" />
                      </button>
                      <button
                        className="hover:bg-muted text-muted-foreground hover:text-foreground rounded p-1.5 transition-colors"
                        onClick={() => setFormModal({ open: true, client })}
                        aria-label="Editar"
                      >
                        <Edit2 className="h-4 w-4" />
                      </button>
                      <button
                        className="hover:bg-badge-critical-bg text-muted-foreground hover:text-badge-critical-text rounded p-1.5 transition-colors"
                        aria-label="Excluir"
                      >
                        <Trash2 className="h-4 w-4" />
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
          {filteredClients.length === 0 && (
            <div className="text-muted-foreground py-12 text-center">Nenhum cliente encontrado</div>
          )}
        </div>

        {/* Pagination */}
        <div className="mt-4 flex items-center justify-between">
          <span className="text-muted-foreground text-sm">
            Mostrando {filteredClients.length} de {clients.length} clientes
          </span>
          <div className="flex items-center gap-2">
            <button
              className="hover:bg-muted border-border rounded-md border p-2 disabled:opacity-50"
              disabled
              aria-label="Página anterior"
            >
              <ChevronLeft className="h-4 w-4" />
            </button>
            <span className="text-foreground text-sm">1 de 1</span>
            <button
              className="hover:bg-muted border-border rounded-md border p-2 disabled:opacity-50"
              disabled
              aria-label="Próxima página"
            >
              <ChevronRight className="h-4 w-4" />
            </button>
          </div>
        </div>
      </div>

      {/* Form Modal */}
      <ClientFormModal
        isOpen={formModal.open}
        onClose={() => setFormModal({ open: false })}
        client={formModal.client}
      />

      {/* Detail Modal */}
      <ClientDetailModal
        isOpen={detailModal.open}
        onClose={() => setDetailModal({ open: false, client: null })}
        client={detailModal.client}
        onEdit={() => {
          setDetailModal({ open: false, client: null });
          setFormModal({ open: true, client: detailModal.client });
        }}
      />
    </div>
  );
}
