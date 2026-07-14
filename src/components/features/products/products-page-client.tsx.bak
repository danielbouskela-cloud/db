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
  Star,
} from 'lucide-react';
import {
  createSeller,
  updateSeller,
  activateSeller,
  deactivateSeller,
  type Seller,
  type SellerStatus,
} from '@/actions/sellers';
import { Banner } from '@/components/ui/banner';

interface SellersPageClientProps {
  initialSellers: Seller[];
  canWrite: boolean;
}

// Format date
function formatDate(date: string): string {
  return new Intl.DateTimeFormat('pt-BR').format(new Date(date));
}

// Seller Form Modal
function SellerFormModal({
  isOpen,
  onClose,
  seller,
  onSuccess,
}: {
  isOpen: boolean;
  onClose: () => void;
  seller?: Seller | null;
  onSuccess: () => void;
}) {
  const isEditing = !!seller;
  const [isLoading, setIsLoading] = React.useState(false);
  const [error, setError] = React.useState<string | null>(null);

  const [formData, setFormData] = React.useState({
    corporateName: seller?.corporateName || '',
    tradeName: seller?.tradeName || '',
    cnpj: seller?.cnpj || '',
    email: seller?.email || '',
    phone: seller?.phone || '',
    address: seller?.address || '',
    city: seller?.city || '',
    state: seller?.state || '',
    status: (seller?.status || 'pending') as SellerStatus,
  });

  // Reset form when modal opens/closes
  React.useEffect(() => {
    if (isOpen) {
      setFormData({
        corporateName: seller?.corporateName || '',
        tradeName: seller?.tradeName || '',
        cnpj: seller?.cnpj || '',
        email: seller?.email || '',
        phone: seller?.phone || '',
        address: seller?.address || '',
        city: seller?.city || '',
        state: seller?.state || '',
        status: (seller?.status || 'pending') as SellerStatus,
      });
      setError(null);
    }
  }, [isOpen, seller]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsLoading(true);
    setError(null);

    try {
      if (isEditing && seller) {
        const result = await updateSeller(seller.id, {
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
        const result = await createSeller({
          corporateName: formData.corporateName,
          tradeName: formData.tradeName,
          cnpj: formData.cnpj,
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
      title={isEditing ? 'Editar Vendedor' : 'Novo Vendedor'}
      className="md:w-[600px]"
    >
      <form onSubmit={handleSubmit} className="space-y-4">
        {error && <Banner variant="critical">{error}</Banner>}

        <div className="grid gap-4 md:grid-cols-2">
          <div className="md:col-span-2">
            <label htmlFor="corporate-name" className="text-foreground mb-1.5 block text-sm font-medium">
              Razão Social <span className="text-destructive">*</span>
            </label>
            <input
              id="corporate-name"
              type="text"
              value={formData.corporateName}
              onChange={(e) => setFormData({ ...formData, corporateName: e.target.value })}
              className="border-input bg-background placeholder:text-muted-foreground focus-visible:ring-ring h-10 w-full rounded-md border px-3 text-sm focus-visible:ring-1 focus-visible:outline-none"
              placeholder="Digite a razão social"
              required
            />
          </div>

          <div>
            <label htmlFor="trade-name" className="text-foreground mb-1.5 block text-sm font-medium">
              Nome Fantasia <span className="text-destructive">*</span>
            </label>
            <input
              id="trade-name"
              type="text"
              value={formData.tradeName}
              onChange={(e) => setFormData({ ...formData, tradeName: e.target.value })}
              className="border-input bg-background placeholder:text-muted-foreground focus-visible:ring-ring h-10 w-full rounded-md border px-3 text-sm focus-visible:ring-1 focus-visible:outline-none"
              placeholder="Digite o nome fantasia"
              required
            />
          </div>

          <div>
            <label htmlFor="cnpj" className="text-foreground mb-1.5 block text-sm font-medium">
              CNPJ <span className="text-destructive">*</span>
            </label>
            <input
              id="cnpj"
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
            <label htmlFor="email" className="text-foreground mb-1.5 block text-sm font-medium">
              Email <span className="text-destructive">*</span>
            </label>
            <input
              id="email"
              type="email"
              value={formData.email}
              onChange={(e) => setFormData({ ...formData, email: e.target.value })}
              className="border-input bg-background placeholder:text-muted-foreground focus-visible:ring-ring h-10 w-full rounded-md border px-3 text-sm focus-visible:ring-1 focus-visible:outline-none"
              placeholder="email@empresa.com.br"
              required
            />
          </div>

          <div>
            <label htmlFor="phone" className="text-foreground mb-1.5 block text-sm font-medium">Telefone</label>
            <input
              id="phone"
              type="tel"
              value={formData.phone}
              onChange={(e) => setFormData({ ...formData, phone: e.target.value })}
              className="border-input bg-background placeholder:text-muted-foreground focus-visible:ring-ring h-10 w-full rounded-md border px-3 text-sm focus-visible:ring-1 focus-visible:outline-none"
              placeholder="(00) 00000-0000"
            />
          </div>

          <div className="md:col-span-2">
            <label htmlFor="address" className="text-foreground mb-1.5 block text-sm font-medium">Endereço</label>
            <input
              id="address"
              type="text"
              value={formData.address}
              onChange={(e) => setFormData({ ...formData, address: e.target.value })}
              className="border-input bg-background placeholder:text-muted-foreground focus-visible:ring-ring h-10 w-full rounded-md border px-3 text-sm focus-visible:ring-1 focus-visible:outline-none"
              placeholder="Rua, número, complemento"
            />
          </div>

          <div>
            <label htmlFor="city" className="text-foreground mb-1.5 block text-sm font-medium">Cidade</label>
            <input
              id="city"
              type="text"
              value={formData.city}
              onChange={(e) => setFormData({ ...formData, city: e.target.value })}
              className="border-input bg-background placeholder:text-muted-foreground focus-visible:ring-ring h-10 w-full rounded-md border px-3 text-sm focus-visible:ring-1 focus-visible:outline-none"
              placeholder="São Paulo"
            />
          </div>

          <div>
            <label htmlFor="state" className="text-foreground mb-1.5 block text-sm font-medium">Estado</label>
            <select
              id="state"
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
            <label htmlFor="status" className="text-foreground mb-1.5 block text-sm font-medium">Status</label>
            <select
              id="status"
              value={formData.status}
              onChange={(e) => setFormData({ ...formData, status: e.target.value as SellerStatus })}
              className="border-input bg-background placeholder:text-muted-foreground focus-visible:ring-ring h-10 w-full rounded-md border px-3 text-sm focus-visible:ring-1 focus-visible:outline-none"
            >
                <option value="active">Ativo</option>
                <option value="inactive">Inativo</option>
                <option value="pending">Pendente</option>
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

// Seller Detail Modal
function SellerDetailModal({
  isOpen,
  onClose,
  seller,
  onEdit,
  onStatusChange,
  canWrite,
}: {
  isOpen: boolean;
  onClose: () => void;
  seller: Seller | null;
  onEdit: () => void;
  onStatusChange: (status: SellerStatus) => void;
  canWrite: boolean;
}) {
  const [isChangingStatus, setIsChangingStatus] = React.useState(false);

  if (!seller) return null;

  const handleStatusChange = async (newStatus: SellerStatus) => {
    setIsChangingStatus(true);
    onStatusChange(newStatus);
    setIsChangingStatus(false);
  };

  const statusConfig: Record<SellerStatus, { label: string; variant: 'success' | 'default' | 'caution' }> = {
    active: { label: 'Ativo', variant: 'success' },
    inactive: { label: 'Inativo', variant: 'default' },
    pending: { label: 'Pendente', variant: 'caution' },
  };

  return (
    <Modal
      isOpen={isOpen}
      onClose={onClose}
      title={seller.tradeName}
      className="md:w-[600px]"
    >
      <div className="space-y-6">
        {/* Status & Rating */}
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2">
            <Badge variant={statusConfig[seller.status].variant} strong={false}>
              {statusConfig[seller.status].label}
            </Badge>
            {seller.rating !== null && seller.rating > 0 && (
              <div className="flex items-center gap-1">
                <Star className="h-4 w-4 fill-yellow-400 text-yellow-400" />
                <span className="text-foreground font-semibold">{seller.rating.toFixed(1)}</span>
              </div>
            )}
          </div>
          <span className="text-muted-foreground text-sm">
            Vendedor desde {formatDate(seller.createdAt)}
          </span>
        </div>

        {/* Info Grid */}
        <div className="grid gap-4 md:grid-cols-2">
          <div className="space-y-1">
            <span className="text-muted-foreground text-xs font-medium uppercase tracking-wide">
              Razão Social
            </span>
            <p className="text-foreground">{seller.corporateName}</p>
          </div>

          <div className="space-y-1">
            <span className="text-muted-foreground text-xs font-medium uppercase tracking-wide">
              CNPJ
            </span>
            <p className="text-foreground font-mono">{seller.cnpj}</p>
          </div>
        </div>

        {/* Contact */}
        <div className="space-y-3">
          <div className="flex items-center gap-3">
            <Mail className="text-muted-foreground h-4 w-4" />
            <span className="text-foreground">{seller.email}</span>
          </div>
          {seller.phone && (
            <div className="flex items-center gap-3">
              <Phone className="text-muted-foreground h-4 w-4" />
              <span className="text-foreground">{seller.phone}</span>
            </div>
          )}
          {(seller.address || seller.city) && (
            <div className="flex items-start gap-3">
              <MapPin className="text-muted-foreground mt-0.5 h-4 w-4" />
              <span className="text-foreground">
                {[seller.address, seller.city, seller.state].filter(Boolean).join(', ')}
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

            {seller.status === 'active' ? (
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
            ) : seller.status === 'pending' ? (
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
                Aprovar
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

export function SellersPageClient({ initialSellers, canWrite }: SellersPageClientProps) {
  const router = useRouter();
  const [sellers, setSellers] = React.useState(initialSellers);
  const [search, setSearch] = React.useState('');
  const [formModal, setFormModal] = React.useState<{
    open: boolean;
    seller?: Seller | null;
  }>({ open: false });
  const [detailModal, setDetailModal] = React.useState<{
    open: boolean;
    seller: Seller | null;
  }>({ open: false, seller: null });

  // Filter sellers
  const filteredSellers = React.useMemo(() => {
    if (!search) return sellers;
    const searchLower = search.toLowerCase();
    return sellers.filter(
      (seller) =>
        seller.corporateName.toLowerCase().includes(searchLower) ||
        seller.tradeName.toLowerCase().includes(searchLower) ||
        seller.cnpj.includes(search)
    );
  }, [sellers, search]);

  const handleSuccess = () => {
    router.refresh();
  };

  const handleStatusChange = async (sellerId: string, newStatus: SellerStatus) => {
    let result;
    if (newStatus === 'active') {
      result = await activateSeller(sellerId);
    } else if (newStatus === 'inactive') {
      result = await deactivateSeller(sellerId);
    } else {
      result = await updateSeller(sellerId, { status: newStatus });
    }

    if (result.success) {
      setSellers((prev) =>
        prev.map((s) => (s.id === sellerId ? { ...s, status: newStatus } : s))
      );
      setDetailModal({ open: false, seller: null });
    }
  };

  return (
    <div className="flex h-screen flex-col">
      {/* Header */}
      <div className="border-border bg-background flex flex-col gap-4 border-b p-6 lg:flex-row lg:items-center lg:justify-between">
        <div>
          <h1 className="text-foreground text-2xl font-bold">Vendedores</h1>
          <p className="text-muted-foreground mt-1">
            Gerencie os vendedores/fornecedores do marketplace
          </p>
        </div>
        {canWrite && (
          <Button onClick={() => setFormModal({ open: true })}>
            <Plus className="mr-2 h-4 w-4" />
            Novo Vendedor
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
                  Vendedor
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
              {filteredSellers.map((seller) => {
                const statusConfig: Record<SellerStatus, { label: string; variant: 'success' | 'default' | 'caution' }> = {
                  active: { label: 'Ativo', variant: 'success' },
                  inactive: { label: 'Inativo', variant: 'default' },
                  pending: { label: 'Pendente', variant: 'caution' },
                };
                return (
                  <tr
                    key={seller.id}
                    className="border-border hover:bg-muted/50 border-b transition-colors"
                  >
                    <td className="px-4 py-3">
                      <div className="flex items-center gap-3">
                        <div className="bg-muted flex h-10 w-10 items-center justify-center rounded-full text-sm font-semibold">
                          {seller.tradeName
                            .split(' ')
                            .map((w) => w[0])
                            .slice(0, 2)
                            .join('')
                            .toUpperCase()}
                        </div>
                        <div>
                          <p className="text-foreground font-medium">{seller.tradeName}</p>
                          <p className="text-muted-foreground text-sm">{seller.corporateName}</p>
                        </div>
                      </div>
                    </td>
                    <td className="text-foreground hidden px-4 py-3 font-mono text-sm md:table-cell">
                      {seller.cnpj}
                    </td>
                    <td className="hidden px-4 py-3 lg:table-cell">
                      <div className="space-y-1">
                        <p className="text-foreground text-sm">{seller.email}</p>
                        {seller.phone && (
                          <p className="text-muted-foreground text-sm">{seller.phone}</p>
                        )}
                      </div>
                    </td>
                    <td className="text-foreground hidden px-4 py-3 text-sm lg:table-cell">
                      {[seller.city, seller.state].filter(Boolean).join(' - ') || '-'}
                    </td>
                    <td className="px-4 py-3">
                      <div className="flex items-center gap-2">
                        <Badge variant={statusConfig[seller.status].variant} strong={false}>
                          {statusConfig[seller.status].label}
                        </Badge>
                        {seller.rating !== null && seller.rating > 0 && (
                          <div className="flex items-center gap-0.5">
                            <Star className="h-3 w-3 fill-yellow-400 text-yellow-400" />
                            <span className="text-muted-foreground text-xs">{seller.rating.toFixed(1)}</span>
                          </div>
                        )}
                      </div>
                    </td>
                    <td className="px-4 py-3">
                      <div className="flex items-center justify-end gap-1">
                        <button
                          className="hover:bg-muted text-muted-foreground hover:text-foreground rounded p-1.5 transition-colors"
                          onClick={() => setDetailModal({ open: true, seller })}
                          aria-label="Ver detalhes"
                        >
                          <Eye className="h-4 w-4" />
                        </button>
                        {canWrite && (
                          <button
                            className="hover:bg-muted text-muted-foreground hover:text-foreground rounded p-1.5 transition-colors"
                            onClick={() => setFormModal({ open: true, seller })}
                            aria-label="Editar"
                          >
                            <Edit2 className="h-4 w-4" />
                          </button>
                        )}
                      </div>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
          {filteredSellers.length === 0 && (
            <div className="text-muted-foreground py-12 text-center">
              Nenhum vendedor encontrado
            </div>
          )}
        </div>

        {/* Pagination */}
        <div className="mt-4 flex items-center justify-between">
          <span className="text-muted-foreground text-sm">
            Mostrando {filteredSellers.length} de {sellers.length} vendedores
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
      <SellerFormModal
        isOpen={formModal.open}
        onClose={() => setFormModal({ open: false })}
        seller={formModal.seller}
        onSuccess={handleSuccess}
      />

      {/* Detail Modal */}
      <SellerDetailModal
        isOpen={detailModal.open}
        onClose={() => setDetailModal({ open: false, seller: null })}
        seller={detailModal.seller}
        canWrite={canWrite}
        onEdit={() => {
          setDetailModal({ open: false, seller: null });
          setFormModal({ open: true, seller: detailModal.seller });
        }}
        onStatusChange={(status) => {
          if (detailModal.seller) {
            handleStatusChange(detailModal.seller.id, status);
          }
        }}
      />
    </div>
  );
}

