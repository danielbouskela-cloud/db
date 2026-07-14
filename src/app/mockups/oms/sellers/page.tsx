'use client';

import * as React from 'react';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Modal } from '@/components/ui/modal';
import {
  Search,
  Plus,
  Store,
  Phone,
  Mail,
  MapPin,
  Edit2,
  Trash2,
  Eye,
  ChevronLeft,
  ChevronRight,
  Package,
  TrendingUp,
  Star,
} from 'lucide-react';

// Mock data
interface Seller {
  id: string;
  name: string;
  tradeName: string;
  cnpj: string;
  email: string;
  phone: string;
  address: string;
  city: string;
  state: string;
  status: 'active' | 'inactive' | 'pending';
  createdAt: string;
  productsCount: number;
  ordersCount: number;
  totalSales: number;
  rating: number;
}

const MOCK_SELLERS: Seller[] = [
  {
    id: '1',
    name: 'Distribuidora ABC Alimentos Ltda',
    tradeName: 'Distribuidora ABC',
    cnpj: '11.222.333/0001-44',
    email: 'comercial@distribuidoraabc.com.br',
    phone: '(11) 3333-4444',
    address: 'Av. Industrial, 1000',
    city: 'Guarulhos',
    state: 'SP',
    status: 'active',
    createdAt: '2023-06-01',
    productsCount: 450,
    ordersCount: 1250,
    totalSales: 2500000,
    rating: 4.8,
  },
  {
    id: '2',
    name: 'Fornecedor XYZ Comercio Ltda',
    tradeName: 'Fornecedor XYZ',
    cnpj: '22.333.444/0001-55',
    email: 'vendas@fornecedorxyz.com.br',
    phone: '(11) 4444-5555',
    address: 'Rua do Comércio, 200',
    city: 'Osasco',
    state: 'SP',
    status: 'active',
    createdAt: '2023-08-15',
    productsCount: 320,
    ordersCount: 890,
    totalSales: 1800000,
    rating: 4.5,
  },
  {
    id: '3',
    name: 'Bebidas Premium Brasil SA',
    tradeName: 'Bebidas Premium',
    cnpj: '33.444.555/0001-66',
    email: 'atendimento@bebidaspremium.com.br',
    phone: '(11) 5555-6666',
    address: 'Rod. Anhanguera, km 30',
    city: 'Jundiaí',
    state: 'SP',
    status: 'active',
    createdAt: '2023-10-20',
    productsCount: 180,
    ordersCount: 520,
    totalSales: 950000,
    rating: 4.7,
  },
  {
    id: '4',
    name: 'Hortifruti Fazenda Verde Ltda',
    tradeName: 'Fazenda Verde',
    cnpj: '44.555.666/0001-77',
    email: 'pedidos@fazendaverde.com.br',
    phone: '(19) 6666-7777',
    address: 'Estrada Rural, s/n',
    city: 'Campinas',
    state: 'SP',
    status: 'pending',
    createdAt: '2024-11-01',
    productsCount: 85,
    ordersCount: 0,
    totalSales: 0,
    rating: 0,
  },
  {
    id: '5',
    name: 'Laticínios Serra Dourada ME',
    tradeName: 'Serra Dourada',
    cnpj: '55.666.777/0001-88',
    email: 'contato@serradourada.com.br',
    phone: '(35) 7777-8888',
    address: 'Rua das Queijarias, 50',
    city: 'Serra Negra',
    state: 'MG',
    status: 'inactive',
    createdAt: '2024-01-10',
    productsCount: 45,
    ordersCount: 120,
    totalSales: 180000,
    rating: 3.9,
  },
];

// Format currency
function formatCurrency(value: number): string {
  return new Intl.NumberFormat('pt-BR', {
    style: 'currency',
    currency: 'BRL',
  }).format(value);
}

// Status config
const statusConfig = {
  active: { label: 'Ativo', variant: 'success' as const },
  inactive: { label: 'Inativo', variant: 'default' as const },
  pending: { label: 'Pendente', variant: 'caution' as const },
};

// Seller Form Modal
function SellerFormModal({
  isOpen,
  onClose,
  seller,
}: {
  isOpen: boolean;
  onClose: () => void;
  seller?: Seller | null;
}) {
  const isEditing = !!seller;

  return (
    <Modal
      isOpen={isOpen}
      onClose={onClose}
      title={isEditing ? 'Editar Vendedor' : 'Novo Vendedor'}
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
            <label htmlFor="seller-corporate-name" className="text-foreground mb-1.5 block text-sm font-medium">
              Razão Social <span className="text-destructive">*</span>
            </label>
            <input
              id="seller-corporate-name"
              type="text"
              defaultValue={seller?.name}
              className="border-input bg-background placeholder:text-muted-foreground focus-visible:ring-ring h-10 w-full rounded-md border px-3 text-sm focus-visible:ring-1 focus-visible:outline-none"
              placeholder="Digite a razão social"
            />
          </div>

          <div>
            <label htmlFor="seller-trade-name" className="text-foreground mb-1.5 block text-sm font-medium">
              Nome Fantasia <span className="text-destructive">*</span>
            </label>
            <input
              id="seller-trade-name"
              type="text"
              defaultValue={seller?.tradeName}
              className="border-input bg-background placeholder:text-muted-foreground focus-visible:ring-ring h-10 w-full rounded-md border px-3 text-sm focus-visible:ring-1 focus-visible:outline-none"
              placeholder="Digite o nome fantasia"
            />
          </div>

          <div>
            <label htmlFor="seller-cnpj" className="text-foreground mb-1.5 block text-sm font-medium">
              CNPJ <span className="text-destructive">*</span>
            </label>
            <input
              id="seller-cnpj"
              type="text"
              defaultValue={seller?.cnpj}
              className="border-input bg-background placeholder:text-muted-foreground focus-visible:ring-ring h-10 w-full rounded-md border px-3 text-sm focus-visible:ring-1 focus-visible:outline-none"
              placeholder="00.000.000/0000-00"
            />
          </div>

          <div>
            <label htmlFor="seller-email" className="text-foreground mb-1.5 block text-sm font-medium">
              Email <span className="text-destructive">*</span>
            </label>
            <input
              id="seller-email"
              type="email"
              defaultValue={seller?.email}
              className="border-input bg-background placeholder:text-muted-foreground focus-visible:ring-ring h-10 w-full rounded-md border px-3 text-sm focus-visible:ring-1 focus-visible:outline-none"
              placeholder="email@empresa.com.br"
            />
          </div>

          <div>
            <label htmlFor="seller-phone" className="text-foreground mb-1.5 block text-sm font-medium">
              Telefone <span className="text-destructive">*</span>
            </label>
            <input
              id="seller-phone"
              type="tel"
              defaultValue={seller?.phone}
              className="border-input bg-background placeholder:text-muted-foreground focus-visible:ring-ring h-10 w-full rounded-md border px-3 text-sm focus-visible:ring-1 focus-visible:outline-none"
              placeholder="(00) 0000-0000"
            />
          </div>

          <div className="md:col-span-2">
            <label htmlFor="seller-address" className="text-foreground mb-1.5 block text-sm font-medium">
              Endereço <span className="text-destructive">*</span>
            </label>
            <input
              id="seller-address"
              type="text"
              defaultValue={seller?.address}
              className="border-input bg-background placeholder:text-muted-foreground focus-visible:ring-ring h-10 w-full rounded-md border px-3 text-sm focus-visible:ring-1 focus-visible:outline-none"
              placeholder="Rua, número, complemento"
            />
          </div>

          <div>
            <label htmlFor="seller-city" className="text-foreground mb-1.5 block text-sm font-medium">
              Cidade <span className="text-destructive">*</span>
            </label>
            <input
              id="seller-city"
              type="text"
              defaultValue={seller?.city}
              className="border-input bg-background placeholder:text-muted-foreground focus-visible:ring-ring h-10 w-full rounded-md border px-3 text-sm focus-visible:ring-1 focus-visible:outline-none"
              placeholder="São Paulo"
            />
          </div>

          <div>
            <label htmlFor="seller-state" className="text-foreground mb-1.5 block text-sm font-medium">
              Estado <span className="text-destructive">*</span>
            </label>
            <select
              id="seller-state"
              defaultValue={seller?.state}
              className="border-input bg-background placeholder:text-muted-foreground focus-visible:ring-ring h-10 w-full rounded-md border px-3 text-sm focus-visible:ring-1 focus-visible:outline-none"
            >
              <option value="">Selecione</option>
              <option value="SP">São Paulo</option>
              <option value="RJ">Rio de Janeiro</option>
              <option value="MG">Minas Gerais</option>
            </select>
          </div>

          <div>
            <label htmlFor="seller-status" className="text-foreground mb-1.5 block text-sm font-medium">Status</label>
            <select
              id="seller-status"
              defaultValue={seller?.status || 'pending'}
              className="border-input bg-background placeholder:text-muted-foreground focus-visible:ring-ring h-10 w-full rounded-md border px-3 text-sm focus-visible:ring-1 focus-visible:outline-none"
            >
              <option value="active">Ativo</option>
              <option value="inactive">Inativo</option>
              <option value="pending">Pendente</option>
            </select>
          </div>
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
}: {
  isOpen: boolean;
  onClose: () => void;
  seller: Seller | null;
  onEdit: () => void;
}) {
  if (!seller) return null;

  return (
    <Modal
      isOpen={isOpen}
      onClose={onClose}
      title={seller.tradeName}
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
        {/* Status & Rating */}
        <div className="flex items-center justify-between">
          <Badge variant={statusConfig[seller.status].variant} strong={false}>
            {statusConfig[seller.status].label}
          </Badge>
          {seller.rating > 0 && (
            <div className="flex items-center gap-1">
              <Star className="h-4 w-4 fill-yellow-400 text-yellow-400" />
              <span className="text-foreground font-semibold">{seller.rating.toFixed(1)}</span>
            </div>
          )}
        </div>

        {/* Info Grid */}
        <div className="grid gap-4 md:grid-cols-2">
          <div className="space-y-1">
            <span className="text-muted-foreground text-xs font-medium uppercase tracking-wide">
              Razão Social
            </span>
            <p className="text-foreground">{seller.name}</p>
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
          <div className="flex items-center gap-3">
            <Phone className="text-muted-foreground h-4 w-4" />
            <span className="text-foreground">{seller.phone}</span>
          </div>
          <div className="flex items-start gap-3">
            <MapPin className="text-muted-foreground mt-0.5 h-4 w-4" />
            <span className="text-foreground">
              {seller.address}, {seller.city} - {seller.state}
            </span>
          </div>
        </div>

        {/* Stats */}
        <div className="border-border grid gap-4 border-t pt-4 md:grid-cols-3">
          <div className="bg-muted/50 rounded-lg p-4">
            <div className="flex items-center gap-2">
              <Package className="text-muted-foreground h-4 w-4" />
              <span className="text-muted-foreground text-sm">Produtos</span>
            </div>
            <p className="text-foreground mt-2 text-2xl font-bold">{seller.productsCount}</p>
          </div>
          <div className="bg-muted/50 rounded-lg p-4">
            <div className="flex items-center gap-2">
              <Store className="text-muted-foreground h-4 w-4" />
              <span className="text-muted-foreground text-sm">Pedidos</span>
            </div>
            <p className="text-foreground mt-2 text-2xl font-bold">{seller.ordersCount}</p>
          </div>
          <div className="bg-muted/50 rounded-lg p-4">
            <div className="flex items-center gap-2">
              <TrendingUp className="text-muted-foreground h-4 w-4" />
              <span className="text-muted-foreground text-sm">Total Vendas</span>
            </div>
            <p className="text-foreground mt-2 text-xl font-bold">
              {formatCurrency(seller.totalSales)}
            </p>
          </div>
        </div>
      </div>
    </Modal>
  );
}

export default function SellersPage() {
  const [sellers] = React.useState(MOCK_SELLERS);
  const [search, setSearch] = React.useState('');
  const [formModal, setFormModal] = React.useState<{ open: boolean; seller?: Seller | null }>({
    open: false,
  });
  const [detailModal, setDetailModal] = React.useState<{ open: boolean; seller: Seller | null }>({
    open: false,
    seller: null,
  });

  // Filter sellers
  const filteredSellers = React.useMemo(() => {
    if (!search) return sellers;
    const searchLower = search.toLowerCase();
    return sellers.filter(
      seller =>
        seller.name.toLowerCase().includes(searchLower) ||
        seller.tradeName.toLowerCase().includes(searchLower) ||
        seller.cnpj.includes(search)
    );
  }, [sellers, search]);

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
        <Button onClick={() => setFormModal({ open: true })}>
          <Plus className="mr-2 h-4 w-4" />
          Novo Vendedor
        </Button>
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
            onChange={e => setSearch(e.target.value)}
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
                <th className="text-muted-foreground px-4 py-3 text-left text-xs font-semibold uppercase tracking-wide">
                  CNPJ
                </th>
                <th className="text-muted-foreground px-4 py-3 text-left text-xs font-semibold uppercase tracking-wide">
                  Localização
                </th>
                <th className="text-muted-foreground px-4 py-3 text-left text-xs font-semibold uppercase tracking-wide">
                  Status
                </th>
                <th className="text-muted-foreground px-4 py-3 text-center text-xs font-semibold uppercase tracking-wide">
                  Rating
                </th>
                <th className="text-muted-foreground px-4 py-3 text-right text-xs font-semibold uppercase tracking-wide">
                  Produtos
                </th>
                <th className="text-muted-foreground px-4 py-3 text-right text-xs font-semibold uppercase tracking-wide">
                  Ações
                </th>
              </tr>
            </thead>
            <tbody>
              {filteredSellers.map(seller => (
                <tr
                  key={seller.id}
                  className="border-border hover:bg-muted/50 border-b transition-colors"
                >
                  <td className="px-4 py-3">
                    <div className="flex items-center gap-3">
                      <div className="bg-muted flex h-10 w-10 items-center justify-center rounded-full text-sm font-semibold">
                        {seller.tradeName
                          .split(' ')
                          .map(w => w[0])
                          .slice(0, 2)
                          .join('')}
                      </div>
                      <div>
                        <p className="text-foreground font-medium">{seller.tradeName}</p>
                        <p className="text-muted-foreground text-sm">{seller.email}</p>
                      </div>
                    </div>
                  </td>
                  <td className="text-foreground px-4 py-3 font-mono text-sm">{seller.cnpj}</td>
                  <td className="text-foreground px-4 py-3 text-sm">
                    {seller.city} - {seller.state}
                  </td>
                  <td className="px-4 py-3">
                    <Badge variant={statusConfig[seller.status].variant} strong={false}>
                      {statusConfig[seller.status].label}
                    </Badge>
                  </td>
                  <td className="px-4 py-3">
                    <div className="flex items-center justify-center gap-1">
                      {seller.rating > 0 ? (
                        <>
                          <Star className="h-4 w-4 fill-yellow-400 text-yellow-400" />
                          <span className="text-foreground font-medium">
                            {seller.rating.toFixed(1)}
                          </span>
                        </>
                      ) : (
                        <span className="text-muted-foreground text-sm">-</span>
                      )}
                    </div>
                  </td>
                  <td className="text-foreground px-4 py-3 text-right font-semibold">
                    {seller.productsCount}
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
                      <button
                        className="hover:bg-muted text-muted-foreground hover:text-foreground rounded p-1.5 transition-colors"
                        onClick={() => setFormModal({ open: true, seller })}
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
      />

      {/* Detail Modal */}
      <SellerDetailModal
        isOpen={detailModal.open}
        onClose={() => setDetailModal({ open: false, seller: null })}
        seller={detailModal.seller}
        onEdit={() => {
          setDetailModal({ open: false, seller: null });
          setFormModal({ open: true, seller: detailModal.seller });
        }}
      />
    </div>
  );
}
