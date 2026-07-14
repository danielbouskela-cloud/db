'use client';

import * as React from 'react';
import { Plus, Search, MoreHorizontal, Edit2, Trash2, Store } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Checkbox } from '@/components/ui/checkbox';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu';
import { Label } from '@/components/ui/label';
import { FullModal } from '@/components/features/oms/full-modal';
import { SearchableSelect } from '@/components/features/oms/searchable-select';
import { mockProducts, mockSellers } from '@/components/features/oms/mock-data';
import type { Product } from '@/components/features/oms/types';

const categories = ['Mercearia', 'Carnes', 'Hortifruti', 'Bebidas', 'Laticínios', 'Padaria'];

const categoryOptions = [
  { value: '', label: 'Todas categorias' },
  ...categories.map((cat) => ({ value: cat, label: cat })),
];

const statusOptions = [
  { value: '', label: 'Todos os status' },
  { value: 'ativo', label: 'Ativo' },
  { value: 'inativo', label: 'Inativo' },
];

function formatCurrency(value: number): string {
  return new Intl.NumberFormat('pt-BR', {
    style: 'currency',
    currency: 'BRL',
  }).format(value);
}

export default function ProductsPage() {
  const [products, setProducts] = React.useState<Product[]>(mockProducts);
  const [search, setSearch] = React.useState('');
  const [categoryFilter, setCategoryFilter] = React.useState<string>('');
  const [statusFilter, setStatusFilter] = React.useState<string>('');
  const [isModalOpen, setIsModalOpen] = React.useState(false);
  const [editingProduct, setEditingProduct] = React.useState<Product | null>(null);

  // Form state
  const [formData, setFormData] = React.useState({
    nome: '',
    categoria: '',
    precoBase: '',
    status: 'ativo',
    vendedores: [] as string[],
  });

  const filteredProducts = React.useMemo(() => {
    return products.filter((product) => {
      const matchesSearch =
        product.nome.toLowerCase().includes(search.toLowerCase()) ||
        product.categoria.toLowerCase().includes(search.toLowerCase());

      const matchesCategory = !categoryFilter || product.categoria === categoryFilter;
      const matchesStatus = !statusFilter || product.status === statusFilter;

      return matchesSearch && matchesCategory && matchesStatus;
    });
  }, [products, search, categoryFilter, statusFilter]);

  const handleCreateProduct = () => {
    setEditingProduct(null);
    setFormData({
      nome: '',
      categoria: '',
      precoBase: '',
      status: 'ativo',
      vendedores: [],
    });
    setIsModalOpen(true);
  };

  const handleEditProduct = (product: Product) => {
    setEditingProduct(product);
    setFormData({
      nome: product.nome,
      categoria: product.categoria,
      precoBase: product.precoBase.toString(),
      status: product.status,
      vendedores: product.vendedores,
    });
    setIsModalOpen(true);
  };

  const handleDeleteProduct = (productId: string) => {
    setProducts((prev) => prev.filter((p) => p.id !== productId));
  };

  const handleSellerToggle = (sellerId: string) => {
    setFormData((prev) => ({
      ...prev,
      vendedores: prev.vendedores.includes(sellerId)
        ? prev.vendedores.filter((id) => id !== sellerId)
        : [...prev.vendedores, sellerId],
    }));
  };

  const handleSaveProduct = (e: React.FormEvent) => {
    e.preventDefault();

    if (editingProduct) {
      // Edit existing
      setProducts((prev) =>
        prev.map((p) =>
          p.id === editingProduct.id
            ? {
                ...p,
                nome: formData.nome,
                categoria: formData.categoria,
                precoBase: parseFloat(formData.precoBase),
                status: formData.status as 'ativo' | 'inativo',
                vendedores: formData.vendedores,
              }
            : p
        )
      );
    } else {
      // Create new
      const newProduct: Product = {
        id: `prod${Date.now()}`,
        nome: formData.nome,
        categoria: formData.categoria,
        precoBase: parseFloat(formData.precoBase),
        status: formData.status as 'ativo' | 'inativo',
        vendedores: formData.vendedores,
        createdAt: new Date().toISOString(),
      };
      setProducts((prev) => [newProduct, ...prev]);
    }
    setIsModalOpen(false);
    setEditingProduct(null);
  };

  const getSellerNames = (sellerIds: string[]) => {
    return sellerIds
      .map((id) => mockSellers.find((s) => s.id === id)?.nome)
      .filter(Boolean)
      .join(', ');
  };

  return (
    <div className="p-4 lg:p-6">
      {/* Header */}
      <div className="mb-6 flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="text-foreground text-2xl font-bold">Produtos</h1>
          <p className="text-muted-foreground text-sm">
            {filteredProducts.length} produto{filteredProducts.length !== 1 ? 's' : ''}
          </p>
        </div>
        <Button onClick={handleCreateProduct}>
          <Plus className="mr-1 h-4 w-4" />
          Novo Produto
        </Button>
      </div>

      {/* Filters */}
      <div className="mb-4 flex flex-col gap-3 sm:flex-row">
        <div className="relative flex-1">
          <Search className="text-muted-foreground absolute top-1/2 left-3 h-4 w-4 -translate-y-1/2" />
          <input
            type="search"
            placeholder="Buscar por nome ou categoria..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="border-input bg-background placeholder:text-muted-foreground focus:ring-ring h-10 w-full rounded-lg border py-2 pr-4 pl-10 text-sm focus:ring-2 focus:outline-none"
          />
        </div>
        <SearchableSelect
          options={categoryOptions}
          value={categoryFilter}
          onChange={setCategoryFilter}
          placeholder="Todas categorias"
          searchPlaceholder="Buscar categoria..."
          className="min-w-44"
        />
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
                  Categoria
                </th>
                <th className="text-muted-foreground px-4 py-3 text-left text-xs font-medium tracking-wider uppercase">
                  Preço Base
                </th>
                <th className="text-muted-foreground px-4 py-3 text-left text-xs font-medium tracking-wider uppercase">
                  Vendedores
                </th>
                <th className="text-muted-foreground px-4 py-3 text-left text-xs font-medium tracking-wider uppercase">
                  Status
                </th>
                <th className="text-muted-foreground px-4 py-3 text-center text-xs font-medium tracking-wider uppercase">
                  Ações
                </th>
              </tr>
            </thead>
            <tbody className="divide-border divide-y">
              {filteredProducts.map((product) => (
                <tr
                  key={product.id}
                  className="hover:bg-muted/30 cursor-pointer transition-colors"
                  onClick={() => handleEditProduct(product)}
                >
                  <td className="px-4 py-3">
                    <span className="text-foreground font-medium">{product.nome}</span>
                  </td>
                  <td className="px-4 py-3">
                    <Badge variant="outline">{product.categoria}</Badge>
                  </td>
                  <td className="px-4 py-3">
                    <span className="text-foreground font-medium">
                      {formatCurrency(product.precoBase)}
                    </span>
                  </td>
                  <td className="px-4 py-3">
                    <div className="flex items-center gap-1">
                      <Store className="text-muted-foreground h-4 w-4" />
                      <span className="text-muted-foreground text-sm">
                        {product.vendedores.length} vendedor
                        {product.vendedores.length !== 1 ? 'es' : ''}
                      </span>
                    </div>
                  </td>
                  <td className="px-4 py-3">
                    <Badge
                      variant={product.status === 'ativo' ? 'success' : 'default'}
                      strong={false}
                    >
                      {product.status === 'ativo' ? 'Ativo' : 'Inativo'}
                    </Badge>
                  </td>
                  <td className="px-4 py-3 text-center" onClick={(e) => e.stopPropagation()}>
                    <DropdownMenu>
                      <DropdownMenuTrigger asChild>
                        <Button variant="ghost" size="icon" aria-label="Ações">
                          <MoreHorizontal className="h-4 w-4" />
                        </Button>
                      </DropdownMenuTrigger>
                      <DropdownMenuContent align="end">
                        <DropdownMenuItem onClick={() => handleEditProduct(product)}>
                          <Edit2 className="mr-2 h-4 w-4" />
                          Editar
                        </DropdownMenuItem>
                        <DropdownMenuItem
                          className="text-badge-critical-text"
                          onClick={() => handleDeleteProduct(product.id)}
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
          {filteredProducts.map((product) => (
            <div
              key={product.id}
              role="button"
              tabIndex={0}
              className="active:bg-muted/30 focus:ring-ring cursor-pointer p-4 focus:ring-2 focus:outline-none"
              onClick={() => handleEditProduct(product)}
              onKeyDown={(e) => {
                if (e.key === 'Enter' || e.key === ' ') {
                  e.preventDefault();
                  handleEditProduct(product);
                }
              }}
              aria-label={`Produto ${product.nome}`}
            >
              <div className="mb-2 flex items-start justify-between">
                <div>
                  <span className="text-foreground font-medium">{product.nome}</span>
                  <Badge
                    variant={product.status === 'ativo' ? 'success' : 'default'}
                    strong={false}
                    className="ml-2"
                  >
                    {product.status === 'ativo' ? 'Ativo' : 'Inativo'}
                  </Badge>
                </div>
                <span className="text-foreground font-semibold">
                  {formatCurrency(product.precoBase)}
                </span>
              </div>
              <div className="flex items-center gap-2">
                <Badge variant="outline">{product.categoria}</Badge>
                <span className="text-muted-foreground text-xs">
                  {product.vendedores.length} vendedor
                  {product.vendedores.length !== 1 ? 'es' : ''}
                </span>
              </div>
            </div>
          ))}
        </div>

        {filteredProducts.length === 0 && (
          <div className="text-muted-foreground p-8 text-center">
            <p>Nenhum produto encontrado</p>
          </div>
        )}
      </div>

      {/* Product Modal */}
      <FullModal
        isOpen={isModalOpen}
        onClose={() => setIsModalOpen(false)}
        title={
          <h2 className="text-foreground text-lg font-semibold">
            {editingProduct ? 'Editar Produto' : 'Novo Produto'}
          </h2>
        }
        footer={
          <div className="flex justify-end gap-2">
            <Button type="button" variant="outline" onClick={() => setIsModalOpen(false)}>
              Cancelar
            </Button>
            <Button type="submit" form="product-form">
              {editingProduct ? 'Salvar' : 'Criar'}
            </Button>
          </div>
        }
        className="md:max-w-2xl lg:max-w-2xl"
      >
        <form
          id="product-form"
          onSubmit={handleSaveProduct}
          className="grid gap-6 p-6 sm:grid-cols-2"
        >
          <div className="sm:col-span-2">
            <Label htmlFor="nome" className="mb-1.5 block">
              Nome <span className="text-badge-critical-text">*</span>
            </Label>
            <input
              id="nome"
              type="text"
              value={formData.nome}
              onChange={(e) => setFormData((prev) => ({ ...prev, nome: e.target.value }))}
              placeholder="Nome do produto"
              required
              className="border-input bg-background placeholder:text-muted-foreground focus:ring-ring h-10 w-full rounded-md border px-3 text-sm focus:ring-2 focus:outline-none"
            />
          </div>

          <div>
            <Label htmlFor="categoria" className="mb-1.5 block">
              Categoria <span className="text-badge-critical-text">*</span>
            </Label>
            <SearchableSelect
              options={categories.map((cat) => ({ value: cat, label: cat }))}
              value={formData.categoria}
              onChange={(value) => setFormData((prev) => ({ ...prev, categoria: value }))}
              placeholder="Selecione..."
              searchPlaceholder="Buscar categoria..."
            />
          </div>

          <div>
            <Label htmlFor="precoBase" className="mb-1.5 block">
              Preço Base <span className="text-badge-critical-text">*</span>
            </Label>
            <input
              id="precoBase"
              type="number"
              step="0.01"
              min="0"
              value={formData.precoBase}
              onChange={(e) => setFormData((prev) => ({ ...prev, precoBase: e.target.value }))}
              placeholder="0.00"
              required
              className="border-input bg-background placeholder:text-muted-foreground focus:ring-ring h-10 w-full rounded-md border px-3 text-sm focus:ring-2 focus:outline-none"
            />
          </div>

          <div className="sm:col-span-2">
            <Label htmlFor="status" className="mb-1.5 block">
              Status <span className="text-badge-critical-text">*</span>
            </Label>
            <SearchableSelect
              options={[
                { value: 'ativo', label: 'Ativo' },
                { value: 'inativo', label: 'Inativo' },
              ]}
              value={formData.status}
              onChange={(value) => setFormData((prev) => ({ ...prev, status: value }))}
              placeholder="Selecione..."
            />
          </div>

          {/* Seller Assignment */}
          <div className="sm:col-span-2">
            <Label className="mb-2 block">Vendedores</Label>
            <div className="bg-muted/30 space-y-2 rounded-lg p-3">
              {mockSellers.map((seller) => (
                <label
                  key={seller.id}
                  className="hover:bg-muted flex cursor-pointer items-center gap-2 rounded p-2"
                >
                  <Checkbox
                    checked={formData.vendedores.includes(seller.id)}
                    onCheckedChange={() => handleSellerToggle(seller.id)}
                  />
                  <span className="text-foreground text-sm">{seller.nome}</span>
                  {seller.status === 'inativo' && (
                    <Badge variant="default" strong={false} className="ml-auto">
                      Inativo
                    </Badge>
                  )}
                </label>
              ))}
            </div>
            {formData.vendedores.length > 0 && (
              <p className="text-muted-foreground mt-2 text-xs">
                Selecionados: {getSellerNames(formData.vendedores)}
              </p>
            )}
          </div>
        </form>
      </FullModal>
    </div>
  );
}
