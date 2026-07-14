'use client';

import * as React from 'react';
import { Plus, Search, MoreHorizontal, Edit2, Trash2, Package } from 'lucide-react';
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
import { mockSellers, mockProducts } from '@/components/features/oms/mock-data';
import type { Seller } from '@/components/features/oms/types';

const sellerFields = [
  {
    name: 'nome',
    label: 'Nome',
    type: 'text' as const,
    placeholder: 'Nome do vendedor',
    required: true,
  },
  {
    name: 'cnpj',
    label: 'CNPJ',
    type: 'text' as const,
    placeholder: '00.000.000/0001-00',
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

export default function SellersPage() {
  const [sellers, setSellers] = React.useState<Seller[]>(mockSellers);
  const [search, setSearch] = React.useState('');
  const [statusFilter, setStatusFilter] = React.useState<string>('');
  const [isModalOpen, setIsModalOpen] = React.useState(false);
  const [editingSeller, setEditingSeller] = React.useState<Seller | null>(null);

  // Calculate products per seller
  const productCountBySeller = React.useMemo(() => {
    const counts: Record<string, number> = {};
    mockProducts.forEach((product) => {
      if (product.status === 'ativo') {
        product.vendedores.forEach((sellerId) => {
          counts[sellerId] = (counts[sellerId] || 0) + 1;
        });
      }
    });
    return counts;
  }, []);

  const filteredSellers = React.useMemo(() => {
    return sellers.filter((seller) => {
      const matchesSearch =
        seller.nome.toLowerCase().includes(search.toLowerCase()) ||
        seller.cnpj.includes(search) ||
        seller.cidade.toLowerCase().includes(search.toLowerCase());

      const matchesStatus = !statusFilter || seller.status === statusFilter;

      return matchesSearch && matchesStatus;
    });
  }, [sellers, search, statusFilter]);

  const handleCreateSeller = () => {
    setEditingSeller(null);
    setIsModalOpen(true);
  };

  const handleEditSeller = (seller: Seller) => {
    setEditingSeller(seller);
    setIsModalOpen(true);
  };

  const handleDeleteSeller = (sellerId: string) => {
    setSellers((prev) => prev.filter((s) => s.id !== sellerId));
  };

  const handleSaveSeller = (data: Record<string, string>) => {
    if (editingSeller) {
      // Edit existing
      setSellers((prev) =>
        prev.map((s) =>
          s.id === editingSeller.id
            ? { ...s, ...data, status: data.status as 'ativo' | 'inativo' }
            : s
        )
      );
    } else {
      // Create new
      const newSeller: Seller = {
        id: `sel${Date.now()}`,
        nome: data.nome,
        cnpj: data.cnpj,
        cidade: data.cidade,
        produtosAtivos: 0,
        status: data.status as 'ativo' | 'inativo',
        createdAt: new Date().toISOString(),
      };
      setSellers((prev) => [newSeller, ...prev]);
    }
    setIsModalOpen(false);
    setEditingSeller(null);
  };

  return (
    <div className="p-4 lg:p-6">
      {/* Header */}
      <div className="mb-6 flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="text-foreground text-2xl font-bold">Vendedores</h1>
          <p className="text-muted-foreground text-sm">
            {filteredSellers.length} vendedor{filteredSellers.length !== 1 ? 'es' : ''}
          </p>
        </div>
        <Button onClick={handleCreateSeller}>
          <Plus className="mr-1 h-4 w-4" />
          Novo Vendedor
        </Button>
      </div>

      {/* Filters */}
      <div className="mb-4 flex flex-col gap-3 sm:flex-row">
        <div className="relative flex-1">
          <Search className="text-muted-foreground absolute top-1/2 left-3 h-4 w-4 -translate-y-1/2" />
          <input
            type="search"
            placeholder="Buscar por nome, CNPJ ou cidade..."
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
                  CNPJ
                </th>
                <th className="text-muted-foreground px-4 py-3 text-left text-xs font-medium tracking-wider uppercase">
                  Cidade
                </th>
                <th className="text-muted-foreground px-4 py-3 text-left text-xs font-medium tracking-wider uppercase">
                  Produtos Ativos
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
              {filteredSellers.map((seller) => (
                <tr
                  key={seller.id}
                  className="hover:bg-muted/30 cursor-pointer transition-colors"
                  onClick={() => handleEditSeller(seller)}
                >
                  <td className="px-4 py-3">
                    <span className="text-foreground font-medium">{seller.nome}</span>
                  </td>
                  <td className="text-muted-foreground px-4 py-3 font-mono text-sm">
                    {seller.cnpj}
                  </td>
                  <td className="text-muted-foreground px-4 py-3 text-sm">{seller.cidade}</td>
                  <td className="px-4 py-3">
                    <div className="flex items-center gap-1">
                      <Package className="text-muted-foreground h-4 w-4" />
                      <span className="text-foreground text-sm">
                        {productCountBySeller[seller.id] || 0}
                      </span>
                    </div>
                  </td>
                  <td className="px-4 py-3">
                    <Badge
                      variant={seller.status === 'ativo' ? 'success' : 'default'}
                      strong={false}
                    >
                      {seller.status === 'ativo' ? 'Ativo' : 'Inativo'}
                    </Badge>
                  </td>
                  <td className="text-muted-foreground px-4 py-3 text-sm">
                    {formatDate(seller.createdAt)}
                  </td>
                  <td className="px-4 py-3 text-center" onClick={(e) => e.stopPropagation()}>
                    <DropdownMenu>
                      <DropdownMenuTrigger asChild>
                        <Button variant="ghost" size="icon" aria-label="Ações">
                          <MoreHorizontal className="h-4 w-4" />
                        </Button>
                      </DropdownMenuTrigger>
                      <DropdownMenuContent align="end">
                        <DropdownMenuItem onClick={() => handleEditSeller(seller)}>
                          <Edit2 className="mr-2 h-4 w-4" />
                          Editar
                        </DropdownMenuItem>
                        <DropdownMenuItem
                          className="text-badge-critical-text"
                          onClick={() => handleDeleteSeller(seller.id)}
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
          {filteredSellers.map((seller) => (
            <div
              key={seller.id}
              role="button"
              tabIndex={0}
              className="active:bg-muted/30 focus:ring-ring cursor-pointer p-4 focus:ring-2 focus:outline-none"
              onClick={() => handleEditSeller(seller)}
              onKeyDown={(e) => {
                if (e.key === 'Enter' || e.key === ' ') {
                  e.preventDefault();
                  handleEditSeller(seller);
                }
              }}
              aria-label={`Vendedor ${seller.nome}`}
            >
              <div className="mb-2 flex items-start justify-between">
                <div>
                  <span className="text-foreground font-medium">{seller.nome}</span>
                  <Badge
                    variant={seller.status === 'ativo' ? 'success' : 'default'}
                    strong={false}
                    className="ml-2"
                  >
                    {seller.status === 'ativo' ? 'Ativo' : 'Inativo'}
                  </Badge>
                </div>
                <div className="flex items-center gap-1">
                  <Package className="text-muted-foreground h-4 w-4" />
                  <span className="text-foreground text-sm">
                    {productCountBySeller[seller.id] || 0}
                  </span>
                </div>
              </div>
              <p className="text-muted-foreground font-mono text-sm">{seller.cnpj}</p>
              <p className="text-muted-foreground text-xs">{seller.cidade}</p>
            </div>
          ))}
        </div>

        {filteredSellers.length === 0 && (
          <div className="text-muted-foreground p-8 text-center">
            <p>Nenhum vendedor encontrado</p>
          </div>
        )}
      </div>

      {/* Modal */}
      <EntityModal
        title="Vendedor"
        isOpen={isModalOpen}
        onClose={() => {
          setIsModalOpen(false);
          setEditingSeller(null);
        }}
        onSave={handleSaveSeller}
        fields={sellerFields}
        initialData={
          editingSeller
            ? {
                nome: editingSeller.nome,
                cnpj: editingSeller.cnpj,
                cidade: editingSeller.cidade,
                status: editingSeller.status,
              }
            : {}
        }
        isEditing={!!editingSeller}
      />
    </div>
  );
}
