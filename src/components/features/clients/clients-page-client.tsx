'use client';

import * as React from 'react';
import { useRouter } from 'next/navigation';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Modal } from '@/components/ui/modal';
import {
  Search,
  Plus,
  Phone,
  Mail,
  MapPin,
  Edit2,
  Eye,
  ChevronLeft,
  ChevronRight,
  Loader2,
  Power,
  PowerOff,
} from 'lucide-react';
import {
  createClientAction,
  updateClient,
  type Client,
  type ClientStatus,
} from '@/actions/clients';
import { Banner } from '@/components/ui/banner';

interface ClientsPageClientProps {
  initialClients: Client[];
  canWrite: boolean;
}

// Format date
function formatDate(date: string): string {
  return new Intl.DateTimeFormat('pt-BR').format(new Date(date));
}

// Client Form Modal
function ClientFormModal({
  isOpen,
  onClose,
  client,
  onSuccess,
}: {
  isOpen: boolean;
  onClose: () => void;
  client?: Client | null;
  onSuccess: () => void;
}) {
  const isEditing = !!client;
  const [isLoading, setIsLoading] = React.useState(false);
  const [error, setError] = React.useState<string | null>(null);

  const [formData, setFormData] = React.useState({
    corporateName: client?.corporateName || '',
    tradeName: client?.tradeName || '',
    cnpj: client?.cnpj || '',
    email: client?.email || '',
    phone: client?.phone || '',
    address: client?.address || '',
    city: client?.city || '',
    state: client?.state || '',
    status: (client?.status || 'active') as ClientStatus,
  });

  // Reset form when modal opens/closes
  React.useEffect(() => {
    if (isOpen) {
      setFormData({
        corporateName: client?.corporateName || '',
        tradeName: client?.tradeName || '',
        cnpj: client?.cnpj || '',
        email: client?.email || '',
        phone: client?.phone || '',
        address: client?.address || '',
        city: client?.city || '',
        state: client?.state || '',
        status: (client?.status || 'active') as ClientStatus,
      });
      setError(null);
    }
  }, [isOpen, client]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsLoading(true);
    setError(null);

    try {
      if (isEditing && client) {
        const result = await updateClient(client.id, {
          corporateName: formData.corporateName,
          tradeName: formData.tradeName,
          email: formData.email,
          phone: formData.phone || undefined,
          address: formData.address || undefined,
          city: formData.city || undefined,
          state: formData.state || undefined,
          status: formData.status,
        });
        if (!result.success) {
          setError(result.error);
          return;
        }
      } else {
        const result = await createClientAction({
          corporateName: formData.corporateName,
          tradeName: formData.tradeName,
          cnpj: formData.cnpj,
          email: formData.email,
          phone: formData.phone || undefined,
          address: formData.address || undefined,
          city: formData.city || undefined,
          state: formData.state || undefined,
        });
        if (!result.success) {
          setError(result.error);
          return;
        }
      }
      onSuccess();
      onClose();
    } catch {
      setError('Erro inesperado. Tente novamente.');
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <Modal
      isOpen={isOpen}
      onClose={onClose}
      title={isEditing ? 'Editar Cliente' : 'Novo Cliente'}
      className="md:w-[600px]"
    >
      <form onSubmit={handleSubmit} className="space-y-4">
        {error && <Banner variant="critical">{error}</Banner>}

        <div className="grid gap-4 md:grid-cols-2">
          <div className="md:col-span-2">
            <label htmlFor="client-corporate-name" className="text-foreground mb-1.5 block text-sm font-medium">
              Razão Social <span className="text-destructive">*</span>
            </label>
            <input
              id="client-corporate-name"
              type="text"
              value={formData.corporateName}
              onChange={(e) => setFormData({ ...formData, corporateName: e.target.value })}
              className="border-input bg-background placeholder:text-muted-foreground focus-visible:ring-ring h-10 w-full rounded-md border px-3 text-sm focus-visible:ring-1 focus-visible:outline-none"
              placeholder="Digite a razão social"
              required
            />
          </div>

          <div>
            <label htmlFor="client-trade-name" className="text-foreground mb-1.5 block text-sm font-medium">
              Nome Fantasia <span className="text-destructive">*</span>
            </label>
            <input
              id="client-trade-name"
              type="text"
              value={formData.tradeName}
              onChange={(e) => setFormData({ ...formData, tradeName: e.target.value })}
              className="border-input bg-background placeholder:text-muted-foreground focus-visible:ring-ring h-10 w-full rounded-md border px-3 text-sm focus-visible:ring-1 focus-visible:outline-none"
              placeholder="Digite o nome fantasia"
              required
            />
          </div>

          <div>
            <label htmlFor="client-cnpj" className="text-foreground mb-1.5 block text-sm font-medium">
              CNPJ <span className="text-destructive">*</span>
            </label>
            <input
              id="client-cnpj"
              type="text"
              value={formData.cnpj}
              onChange={(e) => setFormData({ ...formData, cnpj: e.target.value })}
              disabled={isEditing}
              className="border-input bg-background placeholder:text-muted-foreground focus-visible:ring-ring h-10 w-full rounded-md border px-3 text-sm focus-visible:ring-1 focus-visible:outline-none disabled:opacity-50"
              placeholder="00.000.000/0000-00"
              required
            />
          </div>

          <div>
            <label htmlFor="client-email" className="text-foreground mb-1.5 block text-sm font-medium">
              Email <span className="text-destructive">*</span>
            </label>
            <input
              id="client-email"
              type="email"
              value={formData.email}
              onChange={(e) => setFormData({ ...formData, email: e.target.value })}
              className="border-input bg-background placeholder:text-muted-foreground focus-visible:ring-ring h-10 w-full rounded-md border px-3 text-sm focus-visible:ring-1 focus-visible:outline-none"
              placeholder="email@empresa.com.br"
              required
            />
          </div>

          <div>
            <label htmlFor="client-phone" className="text-foreground mb-1.5 block text-sm font-medium">Telefone</label>
            <input
              id="client-phone"
              type="tel"
              value={formData.phone}
              onChange={(e) => setFormData({ ...formData, phone: e.target.value })}
              className="border-input bg-background placeholder:text-muted-foreground focus-visible:ring-ring h-10 w-full rounded-md border px-3 text-sm focus-visible:ring-1 focus-visible:outline-none"
              placeholder="(00) 00000-0000"
            />
          </div>

          <div className="md:col-span-2">
            <label htmlFor="client-address" className="text-foreground mb-1.5 block text-sm font-medium">Endereço</label>
            <input
              id="client-address"
              type="text"
              value={formData.address}
              onChange={(e) => setFormData({ ...formData, address: e.target.value })}
              className="border-input bg-background placeholder:text-muted-foreground focus-visible:ring-ring h-10 w-full rounded-md border px-3 text-sm focus-visible:ring-1 focus-visible:outline-none"
              placeholder="Rua, número, complemento"
            />
          </div>

          <div>
            <label htmlFor="client-city" className="text-foreground mb-1.5 block text-sm font-medium">Cidade</label>
            <input
              id="client-city"
              type="text"
              value={formData.city}
              onChange={(e) => setFormData({ ...formData, city: e.target.value })}
              className="border-input bg-background placeholder:text-muted-foreground focus-visible:ring-ring h-10 w-full rounded-md border px-3 text-sm focus-visible:ring-1 focus-visible:outline-none"
              placeholder="São Paulo"
            />
          </div>

          <div>
            <label htmlFor="client-state" className="text-foreground mb-1.5 block text-sm font-medium">Estado</label>
            <select
              id="client-state"
              value={formData.state}
              onChange={(e) => setFormData({ ...formData, state: e.target.value })}
              className="border-input bg-background placeholder:text-muted-foreground focus-visible:ring-ring h-10 w-full rounded-md border px-3 text-sm focus-visible:ring-1 focus-visible:outline-none"
            >
              <option value="">Selecione</option>
              <option value="AC">Acre</option>
              <option value="AL">Alagoas</option>
              <option value="AP">Amapá</option>
              <option value="AM">Amazonas</option>
              <option value="BA">Bahia</option>
              <option value="CE">Ceará</option>
              <option value="DF">Distrito Federal</option>
              <option value="ES">Espírito Santo</option>
              <option value="GO">Goiás</option>
              <option value="MA">Maranhão</option>
              <option value="MT">Mato Grosso</option>
              <option value="MS">Mato Grosso do Sul</option>
              <option value="MG">Minas Gerais</option>
              <option value="PA">Pará</option>
              <option value="PB">Paraíba</option>
              <option value="PR">Paraná</option>
              <option value="PE">Pernambuco</option>
              <option value="PI">Piauí</option>
              <option value="RJ">Rio de Janeiro</option>
              <option value="RN">Rio Grande do Norte</option>
              <option value="RS">Rio Grande do Sul</option>
              <option value="RO">Rondônia</option>
              <option value="RR">Roraima</option>
              <option value="SC">Santa Catarina</option>
              <option value="SP">São Paulo</option>
              <option value="SE">Sergipe</option>
              <option value="TO">Tocantins</option>
            </select>
          </div>

          {isEditing && (
            <div>
              <label htmlFor="client-status" className="text-foreground mb-1.5 block text-sm font-medium">Status</label>
              <select
                id="client-status"
                value={formData.status}
                onChange={(e) => setFormData({ ...formData, status: e.target.value as ClientStatus })}
                className="border-input bg-background placeholder:text-muted-foreground focus-visible:ring-ring h-10 w-full rounded-md border px-3 text-sm focus-visible:ring-1 focus-visible:outline-none"
              >
                <option value="active">Ativo</option>
                <option value="inactive">Inativo</option>
              </select>
            </div>
          )}
        </div>

        <div className="flex justify-end gap-3 pt-4">
          <Button type="button" variant="outline" onClick={onClose} disabled={isLoading}>
            Cancelar
          </Button>
          <Button type="submit" disabled={isLoading}>
            {isLoading && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
            {isEditing ? 'Salvar' : 'Criar'}
          </Button>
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
  onStatusChange,
  canWrite,
}: {
  isOpen: boolean;
  onClose: () => void;
  client: Client | null;
  onEdit: () => void;
  onStatusChange: (status: ClientStatus) => void;
  canWrite: boolean;
}) {
  const [isChangingStatus, setIsChangingStatus] = React.useState(false);

  if (!client) return null;

  const handleStatusChange = async (newStatus: ClientStatus) => {
    setIsChangingStatus(true);
    onStatusChange(newStatus);
    setIsChangingStatus(false);
  };

  return (
    <Modal
      isOpen={isOpen}
      onClose={onClose}
      title={client.tradeName}
      className="md:w-[600px]"
    >
      <div className="space-y-6">
        {/* Status */}
        <div className="flex items-center justify-between">
          <Badge variant={client.status === 'active' ? 'success' : 'default'} strong={false}>
            {client.status === 'active' ? 'Ativo' : 'Inativo'}
          </Badge>
          <span className="text-muted-foreground text-sm">
            Cliente desde {formatDate(client.createdAt)}
          </span>
        </div>

        {/* Info Grid */}
        <div className="grid gap-4 md:grid-cols-2">
          <div className="space-y-1">
            <span className="text-muted-foreground text-xs font-medium uppercase tracking-wide">
              Razão Social
            </span>
            <p className="text-foreground">{client.corporateName}</p>
          </div>

          <div className="space-y-1">
            <span className="text-muted-foreground text-xs font-medium uppercase tracking-wide">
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
          {client.phone && (
            <div className="flex items-center gap-3">
              <Phone className="text-muted-foreground h-4 w-4" />
              <span className="text-foreground">{client.phone}</span>
            </div>
          )}
          {(client.address || client.city) && (
            <div className="flex items-start gap-3">
              <MapPin className="text-muted-foreground mt-0.5 h-4 w-4" />
              <span className="text-foreground">
                {[client.address, client.city, client.state].filter(Boolean).join(', ')}
              </span>
            </div>
          )}
        </div>

        {/* Actions */}
        {canWrite && (
          <div className="border-border flex flex-col gap-2 border-t pt-4">
            <Button variant="outline" size="sm" onClick={onEdit} className="w-full">
              <Edit2 className="mr-2 h-4 w-4" />
              Editar
            </Button>

            {client.status === 'active' ? (
              <Button
                variant="outline"
                size="sm"
                onClick={() => handleStatusChange('inactive')}
                disabled={isChangingStatus}
                className="text-badge-critical-text hover:bg-badge-critical-bg w-full"
              >
                {isChangingStatus ? (
                  <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                ) : (
                  <PowerOff className="mr-2 h-4 w-4" />
                )}
                Desativar
              </Button>
            ) : (
              <Button
                variant="outline"
                size="sm"
                onClick={() => handleStatusChange('active')}
                disabled={isChangingStatus}
                className="text-badge-success-text hover:bg-badge-success-bg w-full"
              >
                {isChangingStatus ? (
                  <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                ) : (
                  <Power className="mr-2 h-4 w-4" />
                )}
                Ativar
              </Button>
            )}
          </div>
        )}
      </div>
    </Modal>
  );
}

export function ClientsPageClient({ initialClients, canWrite }: ClientsPageClientProps) {
  const router = useRouter();
  const [clients, setClients] = React.useState(initialClients);
  const [search, setSearch] = React.useState('');
  const [formModal, setFormModal] = React.useState<{
    open: boolean;
    client?: Client | null;
  }>({ open: false });
  const [detailModal, setDetailModal] = React.useState<{
    open: boolean;
    client: Client | null;
  }>({ open: false, client: null });

  // Filter clients
  const filteredClients = React.useMemo(() => {
    if (!search) return clients;
    const searchLower = search.toLowerCase();
    return clients.filter(
      (client) =>
        client.corporateName.toLowerCase().includes(searchLower) ||
        client.tradeName.toLowerCase().includes(searchLower) ||
        client.cnpj.includes(search)
    );
  }, [clients, search]);

  const handleSuccess = () => {
    router.refresh();
  };

  const handleStatusChange = async (clientId: string, newStatus: ClientStatus) => {
    const result = await updateClient(clientId, { status: newStatus });

    if (result.success) {
      setClients((prev) =>
        prev.map((c) => (c.id === clientId ? { ...c, status: newStatus } : c))
      );
      setDetailModal({ open: false, client: null });
    }
  };

  return (
    <div className="flex h-screen flex-col">
      {/* Header */}
      <div className="border-border bg-background flex flex-col gap-4 border-b p-6 lg:flex-row lg:items-center lg:justify-between">
        <div>
          <h1 className="text-foreground text-2xl font-bold">Clientes</h1>
          <p className="text-muted-foreground mt-1">
            Gerencie os clientes do marketplace
          </p>
        </div>
        {canWrite && (
          <Button onClick={() => setFormModal({ open: true })}>
            <Plus className="mr-2 h-4 w-4" />
            Novo Cliente
          </Button>
        )}
      </div>

      {/* Search */}
      <div className="border-border bg-background border-b px-6 py-3">
        <div className="relative max-w-md">
          <Search className="text-muted-foreground pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2" />
          <input
            type="text"
            placeholder="Buscar por nome, CNPJ..."
            className="border-input bg-background placeholder:text-muted-foreground focus-visible:ring-ring h-9 w-full rounded-md border py-2 pl-9 pr-3 text-sm focus-visible:ring-1 focus-visible:outline-none"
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
                <th className="text-muted-foreground px-4 py-3 text-left text-xs font-semibold uppercase tracking-wide">
                  Cliente
                </th>
                <th className="text-muted-foreground hidden px-4 py-3 text-left text-xs font-semibold uppercase tracking-wide md:table-cell">
                  CNPJ
                </th>
                <th className="text-muted-foreground hidden px-4 py-3 text-left text-xs font-semibold uppercase tracking-wide lg:table-cell">
                  Contato
                </th>
                <th className="text-muted-foreground hidden px-4 py-3 text-left text-xs font-semibold uppercase tracking-wide lg:table-cell">
                  Localização
                </th>
                <th className="text-muted-foreground px-4 py-3 text-left text-xs font-semibold uppercase tracking-wide">
                  Status
                </th>
                <th className="text-muted-foreground px-4 py-3 text-right text-xs font-semibold uppercase tracking-wide">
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
                          .join('')
                          .toUpperCase()}
                      </div>
                      <div>
                        <p className="text-foreground font-medium">{client.tradeName}</p>
                        <p className="text-muted-foreground text-sm">{client.corporateName}</p>
                      </div>
                    </div>
                  </td>
                  <td className="text-foreground hidden px-4 py-3 font-mono text-sm md:table-cell">
                    {client.cnpj}
                  </td>
                  <td className="hidden px-4 py-3 lg:table-cell">
                    <div className="space-y-1">
                      <p className="text-foreground text-sm">{client.email}</p>
                      {client.phone && (
                        <p className="text-muted-foreground text-sm">{client.phone}</p>
                      )}
                    </div>
                  </td>
                  <td className="text-foreground hidden px-4 py-3 text-sm lg:table-cell">
                    {[client.city, client.state].filter(Boolean).join(' - ') || '-'}
                  </td>
                  <td className="px-4 py-3">
                    <Badge
                      variant={client.status === 'active' ? 'success' : 'default'}
                      strong={false}
                    >
                      {client.status === 'active' ? 'Ativo' : 'Inativo'}
                    </Badge>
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
                      {canWrite && (
                        <button
                          className="hover:bg-muted text-muted-foreground hover:text-foreground rounded p-1.5 transition-colors"
                          onClick={() => setFormModal({ open: true, client })}
                          aria-label="Editar"
                        >
                          <Edit2 className="h-4 w-4" />
                        </button>
                      )}
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
          {filteredClients.length === 0 && (
            <div className="text-muted-foreground py-12 text-center">
              Nenhum cliente encontrado
            </div>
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
        onSuccess={handleSuccess}
      />

      {/* Detail Modal */}
      <ClientDetailModal
        isOpen={detailModal.open}
        onClose={() => setDetailModal({ open: false, client: null })}
        client={detailModal.client}
        canWrite={canWrite}
        onEdit={() => {
          setDetailModal({ open: false, client: null });
          setFormModal({ open: true, client: detailModal.client });
        }}
        onStatusChange={(status) => {
          if (detailModal.client) {
            handleStatusChange(detailModal.client.id, status);
          }
        }}
      />
    </div>
  );
}

