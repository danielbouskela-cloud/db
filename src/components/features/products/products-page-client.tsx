'use client';

import * as React from 'react';
import { useRouter } from 'next/navigation';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Modal } from '@/components/ui/modal';
import {
  Search,
  Plus,
  Edit2,
  Eye,
  ChevronLeft,
  ChevronRight,
  Loader2,
  Package,
} from 'lucide-react';
import {
  createProduct,
  updateProduct,
  type Product,
  type ProductStatus,
} from '@/actions/products';
import type { Seller } from '@/actions/sellers';
import { Banner } from '@/components/ui/banner';

interface ProductsPageClientProps {
  initialProducts: Product[];
  sellers: Seller[];
  canWrite: boolean;
}

// Categories
const categories = ['Bebidas', 'Mercearia', 'Carnes', 'Hortifruti', 'Laticínios'];

// Format currency
function formatCurrency(value: number): string {
  return new Intl.NumberFormat('pt-BR', {
    style: 'currency',
    currency: 'BRL',
  }).format(value);
}

// Format date
function formatDate(date: string): string {
  return new Intl.DateTimeFormat('pt-BR').format(new Date(date));
}

// Status config
const statusConfig: Record<ProductStatus, { label: string; variant: 'success' | 'default' | 'critical' }> = {
  active: { label: 'Ativo', variant: 'success' },
  inactive: { label: 'Inativo', variant: 'default' },
  out_of_stock: { label: 'Sem Estoque', variant: 'critical' },
};

// Product Form Modal
function ProductFormModal({
  isOpen,
  onClose,
  product,
  sellers,
  onSuccess,
}: {
  isOpen: boolean;
  onClose: () => void;
  product?: Product | null;
  sellers: Seller[];
  onSuccess: () => void;
}) {
  const isEditing = !!product;
  const [isLoading, setIsLoading] = React.useState(false);
  const [error, setError] = React.useState<string | null>(null);

  const [formData, setFormData] = React.useState({
    name: product?.name || '',
    sku: product?.sku || '',
    category: product?.category || '',
    sellerId: product?.sellerId || '',
    price: product?.price?.toString() || '',
    unit: product?.unit || '',
    stock: product?.stock?.toString() || '0',
    description: product?.description || '',
  });

  // Reset form when modal opens/closes
  React.useEffect(() => {
    if (isOpen) {
      setFormData({
        name: product?.name || '',
        sku: product?.sku || '',
        category: product?.category || '',
        sellerId: product?.sellerId || '',
        price: product?.price?.toString() || '',
        unit: product?.unit || '',
        stock: product?.stock?.toString() || '0',
        description: product?.description || '',
      });
      setError(null);
    }
  }, [isOpen, product]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsLoading(true);
    setError(null);

    try {
      if (isEditing && product) {
        const result = await updateProduct(product.id, {
          name: formData.name,
          category: formData.category,
          sellerId: formData.sellerId,
          price: parseFloat(formData.price),
          unit: formData.unit,
          stock: parseInt(formData.stock),
          description: formData.description || undefined,
        });
        if (!result.success) {
          setError(result.error);
          return;
        }
      } else {
        const result = await createProduct({
          name: formData.name,
          sku: formData.sku,
          category: formData.category,
          sellerId: formData.sellerId,
          price: parseFloat(formData.price),
          unit: formData.unit,
          stock: parseInt(formData.stock),
          description: formData.description || undefined,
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
      title={isEditing ? 'Editar Produto' : 'Novo Produto'}
      className="md:w-[600px]"
    >
      <form onSubmit={handleSubmit} className="space-y-4">
        {error && <Banner variant="critical">{error}</Banner>}

        <div className="grid gap-4 md:grid-cols-2">
          <div className="md:col-span-2">
            <label htmlFor="name" className="text-foreground mb-1.5 block text-sm font-medium">
              Nome do Produto <span className="text-destructive">*</span>
            </label>
            <input
              id="name"
              type="text"
              value={formData.name}
              onChange={(e) => setFormData({ ...formData, name: e.target.value })}
              className="border-input bg-background placeholder:text-muted-foreground focus-visible:ring-ring h-10 w-full rounded-md border px-3 text-sm focus-visible:ring-1 focus-visible:outline-none"
              placeholder="Ex: Refrigerante Guaraná 2L"
              required
            />
          </div>

          <div>
            <label htmlFor="sku" className="text-foreground mb-1.5 block text-sm font-medium">
              SKU <span className="text-destructive">*</span>
            </label>
            <input
              id="sku"
              type="text"
              value={formData.sku}
              onChange={(e) => setFormData({ ...formData, sku: e.target.value })}
              disabled={isEditing}
              className="border-input bg-background placeholder:text-muted-foreground focus-visible:ring-ring h-10 w-full rounded-md border px-3 text-sm focus-visible:ring-1 focus-visible:outline-none disabled:opacity-50"
              placeholder="BEB-001"
              required
            />
          </div>

          <div>
            <label htmlFor="category" className="text-foreground mb-1.5 block text-sm font-medium">
              Categoria <span className="text-destructive">*</span>
            </label>
            <select
              id="category"
              value={formData.category}
              onChange={(e) => setFormData({ ...formData, category: e.target.value })}
              className="border-input bg-background placeholder:text-muted-foreground focus-visible:ring-ring h-10 w-full rounded-md border px-3 text-sm focus-visible:ring-1 focus-visible:outline-none"
              required
            >
              <option value="">Selecione</option>
              {categories.map((cat) => (
                <option key={cat} value={cat}>
                  {cat}
                </option>
              ))}
            </select>
          </div>

          <div>
            <label htmlFor="seller" className="text-foreground mb-1.5 block text-sm font-medium">
              Vendedor <span className="text-destructive">*</span>
            </label>
            <select
              id="seller"
              value={formData.sellerId}
              onChange={(e) => setFormData({ ...formData, sellerId: e.target.value })}
              className="border-input bg-background placeholder:text-muted-foreground focus-visible:ring-ring h-10 w-full rounded-md border px-3 text-sm focus-visible:ring-1 focus-visible:outline-none"
              required
            >
              <option value="">Selecione</option>
              {sellers
                .filter((s) => s.status === 'active')
                .map((seller) => (
                  <option key={seller.id} value={seller.id}>
                    {seller.tradeName}
                  </option>
                ))}
            </select>
          </div>

          <div>
            <label htmlFor="price" className="text-foreground mb-1.5 block text-sm font-medium">
              Preço <span className="text-destructive">*</span>
            </label>
            <input
              id="price"
              type="number"
              step="0.01"
              min="0"
              value={formData.price}
              onChange={(e) => setFormData({ ...formData, price: e.target.value })}
              className="border-input bg-background placeholder:text-muted-foreground focus-visible:ring-ring h-10 w-full rounded-md border px-3 text-sm focus-visible:ring-1 focus-visible:outline-none"
              placeholder="0.00"
              required
            />
          </div>

          <div>
            <label htmlFor="unit" className="text-foreground mb-1.5 block text-sm font-medium">
              Unidade <span className="text-destructive">*</span>
            </label>
            <input
              id="unit"
              type="text"
              value={formData.unit}
              onChange={(e) => setFormData({ ...formData, unit: e.target.value })}
              className="border-input bg-background placeholder:text-muted-foreground focus-visible:ring-ring h-10 w-full rounded-md border px-3 text-sm focus-visible:ring-1 focus-visible:outline-none"
              placeholder="unidade, kg, pacote..."
              required
            />
          </div>

          <div>
            <label htmlFor="stock" className="text-foreground mb-1.5 block text-sm font-medium">
              Estoque
            </label>
            <input
              id="stock"
              type="number"
              min="0"
              value={formData.stock}
              onChange={(e) => setFormData({ ...formData, stock: e.target.value })}
              className="border-input bg-background placeholder:text-muted-foreground focus-visible:ring-ring h-10 w-full rounded-md border px-3 text-sm focus-visible:ring-1 focus-visible:outline-none"
              placeholder="0"
            />
          </div>

          <div className="md:col-span-2">
            <label htmlFor="description" className="text-foreground mb-1.5 block text-sm font-medium">
              Descrição
            </label>
            <textarea
              id="description"
              value={formData.description}
              onChange={(e) => setFormData({ ...formData, description: e.target.value })}
              className="border-input bg-background placeholder:text-muted-foreground focus-visible:ring-ring min-h-[80px] w-full rounded-md border px-3 py-2 text-sm focus-visible:ring-1 focus-visible:outline-none"
              placeholder="Descrição do produto..."
            />
          </div>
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

// Product Detail Modal
function ProductDetailModal({
  isOpen,
  onClose,
  product,
  onEdit,
  canWrite,
}: {
  isOpen: boolean;
  onClose: () => void;
  product: Product | null;
  onEdit: () => void;
  canWrite: boolean;
}) {
  if (!product) return null;

  return (
    <Modal
      isOpen={isOpen}
      onClose={onClose}
      title={product.name}
      className="md:w-[600px]"
    >
      <div className="space-y-6">
        {/* Status */}
        <div className="flex items-center justify-between">
          <Badge variant={statusConfig[product.status].variant} strong={false}>
            {statusConfig[product.status].label}
          </Badge>
          <span className="text-muted-foreground text-sm">
            Criado em {formatDate(product.createdAt)}
          </span>
        </div>

        {/* Info Grid */}
        <div className="grid gap-4 md:grid-cols-2">
          <div className="space-y-1">
            <span className="text-muted-foreground text-xs font-medium uppercase tracking-wide">
              SKU
            </span>
            <p className="text-foreground font-mono">{product.sku}</p>
          </div>

          <div className="space-y-1">
            <span className="text-muted-foreground text-xs font-medium uppercase tracking-wide">
              Categoria
            </span>
            <p className="text-foreground">{product.category}</p>
          </div>

          <div className="space-y-1">
            <span className="text-muted-foreground text-xs font-medium uppercase tracking-wide">
              Vendedor
            </span>
            <p className="text-foreground">{product.sellerName || '—'}</p>
          </div>

          <div className="space-y-1">
            <span className="text-muted-foreground text-xs font-medium uppercase tracking-wide">
              Preço
            </span>
            <p className="text-foreground font-semibold">{formatCurrency(product.price)}</p>
          </div>

          <div className="space-y-1">
            <span className="text-muted-foreground text-xs font-medium uppercase tracking-wide">
              Unidade
            </span>
            <p className="text-foreground">{product.unit}</p>
          </div>

          <div className="space-y-1">
            <span className="text-muted-foreground text-xs font-medium uppercase tracking-wide">
              Estoque
            </span>
            <p className="text-foreground font-semibold">{product.stock}</p>
          </div>
        </div>

        {/* Description */}
        {product.description && (
          <div className="space-y-1">
            <span className="text-muted-foreground text-xs font-medium uppercase tracking-wide">
              Descrição
            </span>
            <p className="text-foreground">{product.description}</p>
          </div>
        )}

        {/* Actions */}
        {canWrite && (
          <div className="border-border flex flex-col gap-2 border-t pt-4">
            <Button variant="outline" size="sm" onClick={onEdit} className="w-full">
              <Edit2 className="mr-2 h-4 w-4" />
              Editar
            </Button>
          </div>
        )}
      </div>
    </Modal>
  );
}

export function ProductsPageClient({
  initialProducts,
  sellers,
  canWrite,
}: ProductsPageClientProps) {
  const router = useRouter();
  const [products] = React.useState(initialProducts);
  const [search, setSearch] = React.useState('');
  const [categoryFilter, setCategoryFilter] = React.useState('');
  const [formModal, setFormModal] = React.useState<{
    open: boolean;
    product?: Product | null;
  }>({ open: false });
  const [detailModal, setDetailModal] = React.useState<{
    open: boolean;
    product: Product | null;
  }>({ open: false, product: null });

  // Filter products
  const filteredProducts = React.useMemo(() => {
    let filtered = products;
    if (categoryFilter) {
      filtered = filtered.filter((p) => p.category === categoryFilter);
    }
    if (search) {
      const searchLower = search.toLowerCase();
      filtered = filtered.filter(
        (product) =>
          product.name.toLowerCase().includes(searchLower) ||
          product.sku.toLowerCase().includes(searchLower) ||
          product.sellerName?.toLowerCase().includes(searchLower)
      );
    }
    return filtered;
  }, [products, search, categoryFilter]);

  const handleSuccess = () => {
    router.refresh();
  };

  return (
    <div className="flex h-screen flex-col">
      {/* Header */}
      <div className="border-border bg-background flex flex-col gap-4 border-b p-6 lg:flex-row lg:items-center lg:justify-between">
        <div>
          <h1 className="text-foreground text-2xl font-bold">Catálogo de Produtos</h1>
          <p className="text-muted-foreground mt-1">
            Gerencie o catálogo de produtos do marketplace
          </p>
        </div>
        {canWrite && (
          <Button onClick={() => setFormModal({ open: true })}>
            <Plus className="mr-2 h-4 w-4" />
            Novo Produto
          </Button>
        )}
      </div>

      {/* Filters */}
      <div className="border-border bg-background flex flex-wrap items-center gap-3 border-b px-6 py-3">
        <div className="relative flex-1 md:max-w-xs">
          <Search className="text-muted-foreground pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2" />
          <input
            type="text"
            placeholder="Buscar por nome, SKU..."
            className="border-input bg-background placeholder:text-muted-foreground focus-visible:ring-ring h-9 w-full rounded-md border py-2 pl-9 pr-3 text-sm focus-visible:ring-1 focus-visible:outline-none"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
          />
        </div>

        <select
          value={categoryFilter}
          onChange={(e) => setCategoryFilter(e.target.value)}
          className="border-input bg-background focus-visible:ring-ring h-9 rounded-md border px-3 text-sm focus-visible:ring-1 focus-visible:outline-none"
        >
          <option value="">Todas as categorias</option>
          {categories.map((cat) => (
            <option key={cat} value={cat}>
              {cat}
            </option>
          ))}
        </select>
      </div>

      {/* Table */}
      <div className="flex-1 overflow-auto p-6">
        <div className="bg-card border-border overflow-hidden rounded-lg border shadow-sm">
          <table className="w-full">
            <thead className="bg-muted/50">
              <tr className="border-border border-b">
                <th className="text-muted-foreground px-4 py-3 text-left text-xs font-semibold uppercase tracking-wide">
                  Produto
                </th>
                <th className="text-muted-foreground px-4 py-3 text-left text-xs font-semibold uppercase tracking-wide">
                  SKU
                </th>
                <th className="text-muted-foreground hidden px-4 py-3 text-left text-xs font-semibold uppercase tracking-wide md:table-cell">
                  Categoria
                </th>
                <th className="text-muted-foreground hidden px-4 py-3 text-left text-xs font-semibold uppercase tracking-wide lg:table-cell">
                  Vendedor
                </th>
                <th className="text-muted-foreground px-4 py-3 text-right text-xs font-semibold uppercase tracking-wide">
                  Preço
                </th>
                <th className="text-muted-foreground hidden px-4 py-3 text-right text-xs font-semibold uppercase tracking-wide md:table-cell">
                  Estoque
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
              {filteredProducts.map((product) => (
                <tr
                  key={product.id}
                  className="border-border hover:bg-muted/50 border-b transition-colors"
                >
                  <td className="px-4 py-3">
                    <div className="flex items-center gap-3">
                      <div className="bg-muted flex h-10 w-10 items-center justify-center rounded-full">
                        <Package className="h-5 w-5 text-muted-foreground" />
                      </div>
                      <div>
                        <p className="text-foreground font-medium">{product.name}</p>
                        {product.description && (
                          <p className="text-muted-foreground text-xs line-clamp-1">{product.description}</p>
                        )}
                      </div>
                    </div>
                  </td>
                  <td className="text-foreground px-4 py-3 font-mono text-sm">
                    {product.sku}
                  </td>
                  <td className="text-foreground hidden px-4 py-3 text-sm md:table-cell">
                    {product.category}
                  </td>
                  <td className="text-foreground hidden px-4 py-3 text-sm lg:table-cell">
                    {product.sellerName || '—'}
                  </td>
                  <td className="text-foreground px-4 py-3 text-right font-semibold">
                    {formatCurrency(product.price)}
                  </td>
                  <td className="text-foreground hidden px-4 py-3 text-right md:table-cell">
                    {product.stock} {product.unit}
                  </td>
                  <td className="px-4 py-3">
                    <Badge variant={statusConfig[product.status].variant} strong={false}>
                      {statusConfig[product.status].label}
                    </Badge>
                  </td>
                  <td className="px-4 py-3">
                    <div className="flex items-center justify-end gap-1">
                      <button
                        className="hover:bg-muted text-muted-foreground hover:text-foreground rounded p-1.5 transition-colors"
                        onClick={() => setDetailModal({ open: true, product })}
                        aria-label="Ver detalhes"
                      >
                        <Eye className="h-4 w-4" />
                      </button>
                      {canWrite && (
                        <button
                          className="hover:bg-muted text-muted-foreground hover:text-foreground rounded p-1.5 transition-colors"
                          onClick={() => setFormModal({ open: true, product })}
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
          {filteredProducts.length === 0 && (
            <div className="text-muted-foreground py-12 text-center">
              Nenhum produto encontrado
            </div>
          )}
        </div>

        {/* Pagination */}
        <div className="mt-4 flex items-center justify-between">
          <span className="text-muted-foreground text-sm">
            Mostrando {filteredProducts.length} de {products.length} produtos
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
      <ProductFormModal
        isOpen={formModal.open}
        onClose={() => setFormModal({ open: false })}
        product={formModal.product}
        sellers={sellers}
        onSuccess={handleSuccess}
      />

      {/* Detail Modal */}
      <ProductDetailModal
        isOpen={detailModal.open}
        onClose={() => setDetailModal({ open: false, product: null })}
        product={detailModal.product}
        canWrite={canWrite}
        onEdit={() => {
          setDetailModal({ open: false, product: null });
          setFormModal({ open: true, product: detailModal.product });
        }}
      />
    </div>
  );
}

