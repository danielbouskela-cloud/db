'use client';

import * as React from 'react';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Modal } from '@/components/ui/modal';
import {
  Search,
  Plus,
  Package,
  Edit2,
  Trash2,
  Eye,
  ChevronLeft,
  ChevronRight,
  Store,
  Tag,
  Box,
  Image as ImageIcon,
} from 'lucide-react';

// Mock data
interface Product {
  id: string;
  name: string;
  sku: string;
  category: string;
  seller: {
    id: string;
    name: string;
  };
  price: number;
  unit: string;
  stock: number;
  status: 'active' | 'inactive' | 'out_of_stock';
  description: string;
  image?: string;
  createdAt: string;
}

const MOCK_PRODUCTS: Product[] = [
  {
    id: '1',
    name: 'Refrigerante Guaraná Antarctica 2L',
    sku: 'BEB-001',
    category: 'Bebidas',
    seller: { id: 's1', name: 'Distribuidora ABC' },
    price: 6.99,
    unit: 'unidade',
    stock: 450,
    status: 'active',
    description: 'Refrigerante Guaraná Antarctica Pet 2 Litros',
    createdAt: '2024-01-15',
  },
  {
    id: '2',
    name: 'Cerveja Brahma 350ml',
    sku: 'BEB-002',
    category: 'Bebidas',
    seller: { id: 's3', name: 'Bebidas Premium' },
    price: 3.5,
    unit: 'lata',
    stock: 1200,
    status: 'active',
    description: 'Cerveja Brahma Pilsen Lata 350ml',
    createdAt: '2024-01-20',
  },
  {
    id: '3',
    name: 'Arroz Tipo 1 5kg',
    sku: 'MER-001',
    category: 'Mercearia',
    seller: { id: 's1', name: 'Distribuidora ABC' },
    price: 24.9,
    unit: 'pacote',
    stock: 280,
    status: 'active',
    description: 'Arroz Branco Tipo 1 Agulhinha 5kg',
    createdAt: '2024-02-01',
  },
  {
    id: '4',
    name: 'Feijão Carioca 1kg',
    sku: 'MER-002',
    category: 'Mercearia',
    seller: { id: 's2', name: 'Fornecedor XYZ' },
    price: 8.9,
    unit: 'pacote',
    stock: 0,
    status: 'out_of_stock',
    description: 'Feijão Carioca Tipo 1 1kg',
    createdAt: '2024-02-10',
  },
  {
    id: '5',
    name: 'Picanha Bovina 1kg',
    sku: 'CAR-001',
    category: 'Carnes',
    seller: { id: 's2', name: 'Fornecedor XYZ' },
    price: 89.9,
    unit: 'kg',
    stock: 45,
    status: 'active',
    description: 'Picanha Bovina Premium Resfriada',
    createdAt: '2024-03-01',
  },
  {
    id: '6',
    name: 'Alface Americana',
    sku: 'HOR-001',
    category: 'Hortifruti',
    seller: { id: 's4', name: 'Fazenda Verde' },
    price: 4.5,
    unit: 'unidade',
    stock: 80,
    status: 'active',
    description: 'Alface Americana Fresca',
    createdAt: '2024-03-15',
  },
  {
    id: '7',
    name: 'Queijo Mussarela 500g',
    sku: 'LAT-001',
    category: 'Laticínios',
    seller: { id: 's5', name: 'Serra Dourada' },
    price: 32.0,
    unit: 'pacote',
    stock: 0,
    status: 'inactive',
    description: 'Queijo Mussarela Fatiado 500g',
    createdAt: '2024-04-01',
  },
  {
    id: '8',
    name: 'Óleo de Soja 900ml',
    sku: 'MER-003',
    category: 'Mercearia',
    seller: { id: 's1', name: 'Distribuidora ABC' },
    price: 7.9,
    unit: 'garrafa',
    stock: 620,
    status: 'active',
    description: 'Óleo de Soja Refinado 900ml',
    createdAt: '2024-04-10',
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
  out_of_stock: { label: 'Sem Estoque', variant: 'critical' as const },
};

// Categories
const categories = ['Bebidas', 'Mercearia', 'Carnes', 'Hortifruti', 'Laticínios'];

// Product Form Modal
function ProductFormModal({
  isOpen,
  onClose,
  product,
}: {
  isOpen: boolean;
  onClose: () => void;
  product?: Product | null;
}) {
  const isEditing = !!product;

  return (
    <Modal
      isOpen={isOpen}
      onClose={onClose}
      title={isEditing ? 'Editar Produto' : 'Novo Produto'}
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
            <label htmlFor="product-name" className="text-foreground mb-1.5 block text-sm font-medium">
              Nome do Produto <span className="text-destructive">*</span>
            </label>
            <input
              id="product-name"
              type="text"
              defaultValue={product?.name}
              className="border-input bg-background placeholder:text-muted-foreground focus-visible:ring-ring h-10 w-full rounded-md border px-3 text-sm focus-visible:ring-1 focus-visible:outline-none"
              placeholder="Ex: Refrigerante Guaraná 2L"
            />
          </div>

          <div>
            <label htmlFor="sku" className="text-foreground mb-1.5 block text-sm font-medium">
              SKU <span className="text-destructive">*</span>
            </label>
            <input
              id="sku"
              type="text"
              defaultValue={product?.sku}
              className="border-input bg-background placeholder:text-muted-foreground focus-visible:ring-ring h-10 w-full rounded-md border px-3 text-sm focus-visible:ring-1 focus-visible:outline-none"
              placeholder="BEB-001"
            />
          </div>

          <div>
            <label htmlFor="category" className="text-foreground mb-1.5 block text-sm font-medium">
              Categoria <span className="text-destructive">*</span>
            </label>
            <select
              id="category"
              defaultValue={product?.category}
              className="border-input bg-background placeholder:text-muted-foreground focus-visible:ring-ring h-10 w-full rounded-md border px-3 text-sm focus-visible:ring-1 focus-visible:outline-none"
            >
              <option value="">Selecione</option>
              {categories.map(cat => (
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
              defaultValue={product?.seller.id}
              className="border-input bg-background placeholder:text-muted-foreground focus-visible:ring-ring h-10 w-full rounded-md border px-3 text-sm focus-visible:ring-1 focus-visible:outline-none"
            >
              <option value="">Selecione</option>
              <option value="s1">Distribuidora ABC</option>
              <option value="s2">Fornecedor XYZ</option>
              <option value="s3">Bebidas Premium</option>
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
              defaultValue={product?.price}
              className="border-input bg-background placeholder:text-muted-foreground focus-visible:ring-ring h-10 w-full rounded-md border px-3 text-sm focus-visible:ring-1 focus-visible:outline-none"
              placeholder="0,00"
            />
          </div>

          <div>
            <label htmlFor="unit" className="text-foreground mb-1.5 block text-sm font-medium">
              Unidade <span className="text-destructive">*</span>
            </label>
            <select
              id="unit"
              defaultValue={product?.unit}
              className="border-input bg-background placeholder:text-muted-foreground focus-visible:ring-ring h-10 w-full rounded-md border px-3 text-sm focus-visible:ring-1 focus-visible:outline-none"
            >
              <option value="">Selecione</option>
              <option value="unidade">Unidade</option>
              <option value="kg">Kg</option>
              <option value="pacote">Pacote</option>
              <option value="lata">Lata</option>
              <option value="garrafa">Garrafa</option>
              <option value="caixa">Caixa</option>
            </select>
          </div>

          <div>
            <label htmlFor="stock" className="text-foreground mb-1.5 block text-sm font-medium">
              Estoque <span className="text-destructive">*</span>
            </label>
            <input
              id="stock"
              type="number"
              defaultValue={product?.stock}
              className="border-input bg-background placeholder:text-muted-foreground focus-visible:ring-ring h-10 w-full rounded-md border px-3 text-sm focus-visible:ring-1 focus-visible:outline-none"
              placeholder="0"
            />
          </div>

          <div>
            <label htmlFor="product-status" className="text-foreground mb-1.5 block text-sm font-medium">Status</label>
            <select
              id="product-status"
              defaultValue={product?.status || 'active'}
              className="border-input bg-background placeholder:text-muted-foreground focus-visible:ring-ring h-10 w-full rounded-md border px-3 text-sm focus-visible:ring-1 focus-visible:outline-none"
            >
              <option value="active">Ativo</option>
              <option value="inactive">Inativo</option>
              <option value="out_of_stock">Sem Estoque</option>
            </select>
          </div>

          <div className="md:col-span-2">
            <label htmlFor="description" className="text-foreground mb-1.5 block text-sm font-medium">Descrição</label>
            <textarea
              id="description"
              defaultValue={product?.description}
              rows={3}
              className="border-input bg-background placeholder:text-muted-foreground focus-visible:ring-ring w-full rounded-md border px-3 py-2 text-sm focus-visible:ring-1 focus-visible:outline-none"
              placeholder="Descrição do produto..."
            />
          </div>

          <div className="md:col-span-2">
            <label htmlFor="image" className="text-foreground mb-1.5 block text-sm font-medium">Imagem</label>
            <div id="image" className="border-border hover:bg-muted/50 flex cursor-pointer flex-col items-center justify-center rounded-lg border-2 border-dashed p-6 transition-colors">
              <ImageIcon className="text-muted-foreground mb-2 h-8 w-8" />
              <span className="text-muted-foreground text-sm">
                Clique para fazer upload ou arraste a imagem
              </span>
            </div>
          </div>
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
}: {
  isOpen: boolean;
  onClose: () => void;
  product: Product | null;
  onEdit: () => void;
}) {
  if (!product) return null;

  return (
    <Modal
      isOpen={isOpen}
      onClose={onClose}
      title={product.name}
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
        {/* Status & Price */}
        <div className="flex items-center justify-between">
          <Badge variant={statusConfig[product.status].variant} strong={false}>
            {statusConfig[product.status].label}
          </Badge>
          <span className="text-foreground text-2xl font-bold">
            {formatCurrency(product.price)}
            <span className="text-muted-foreground text-sm font-normal">/{product.unit}</span>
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
            <div className="flex items-center gap-1">
              <Tag className="text-muted-foreground h-4 w-4" />
              <p className="text-foreground">{product.category}</p>
            </div>
          </div>

          <div className="space-y-1">
            <span className="text-muted-foreground text-xs font-medium uppercase tracking-wide">
              Vendedor
            </span>
            <div className="flex items-center gap-1">
              <Store className="text-muted-foreground h-4 w-4" />
              <p className="text-foreground">{product.seller.name}</p>
            </div>
          </div>

          <div className="space-y-1">
            <span className="text-muted-foreground text-xs font-medium uppercase tracking-wide">
              Estoque
            </span>
            <div className="flex items-center gap-1">
              <Box className="text-muted-foreground h-4 w-4" />
              <p className="text-foreground">
                {product.stock} {product.unit}s
              </p>
            </div>
          </div>
        </div>

        {/* Description */}
        <div className="space-y-1">
          <span className="text-muted-foreground text-xs font-medium uppercase tracking-wide">
            Descrição
          </span>
          <p className="text-foreground">{product.description}</p>
        </div>

        {/* Image Placeholder */}
        <div className="bg-muted flex aspect-video items-center justify-center rounded-lg">
          <div className="text-center">
            <Package className="text-muted-foreground mx-auto h-12 w-12" />
            <span className="text-muted-foreground mt-2 block text-sm">Sem imagem</span>
          </div>
        </div>
      </div>
    </Modal>
  );
}

export default function ProductsPage() {
  const [products] = React.useState(MOCK_PRODUCTS);
  const [search, setSearch] = React.useState('');
  const [categoryFilter, setCategoryFilter] = React.useState('');
  const [formModal, setFormModal] = React.useState<{ open: boolean; product?: Product | null }>({
    open: false,
  });
  const [detailModal, setDetailModal] = React.useState<{ open: boolean; product: Product | null }>(
    {
      open: false,
      product: null,
    }
  );

  // Filter products
  const filteredProducts = React.useMemo(() => {
    return products.filter(product => {
      if (categoryFilter && product.category !== categoryFilter) {
        return false;
      }
      if (search) {
        const searchLower = search.toLowerCase();
        return (
          product.name.toLowerCase().includes(searchLower) ||
          product.sku.toLowerCase().includes(searchLower) ||
          product.seller.name.toLowerCase().includes(searchLower)
        );
      }
      return true;
    });
  }, [products, search, categoryFilter]);

  return (
    <div className="flex h-screen flex-col">
      {/* Header */}
      <div className="border-border bg-background flex flex-col gap-4 border-b p-6 lg:flex-row lg:items-center lg:justify-between">
        <div>
          <h1 className="text-foreground text-2xl font-bold">Catálogo de Produtos</h1>
          <p className="text-muted-foreground mt-1">Gerencie o catálogo de produtos do marketplace</p>
        </div>
        <Button onClick={() => setFormModal({ open: true })}>
          <Plus className="mr-2 h-4 w-4" />
          Novo Produto
        </Button>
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
            onChange={e => setSearch(e.target.value)}
          />
        </div>

        <select
          value={categoryFilter}
          onChange={e => setCategoryFilter(e.target.value)}
          className="border-input bg-background focus-visible:ring-ring h-9 rounded-md border px-3 text-sm focus-visible:ring-1 focus-visible:outline-none"
        >
          <option value="">Todas as categorias</option>
          {categories.map(cat => (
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
                <th className="text-muted-foreground px-4 py-3 text-left text-xs font-semibold uppercase tracking-wide">
                  Categoria
                </th>
                <th className="text-muted-foreground px-4 py-3 text-left text-xs font-semibold uppercase tracking-wide">
                  Vendedor
                </th>
                <th className="text-muted-foreground px-4 py-3 text-right text-xs font-semibold uppercase tracking-wide">
                  Preço
                </th>
                <th className="text-muted-foreground px-4 py-3 text-right text-xs font-semibold uppercase tracking-wide">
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
              {filteredProducts.map(product => (
                <tr
                  key={product.id}
                  className="border-border hover:bg-muted/50 border-b transition-colors"
                >
                  <td className="px-4 py-3">
                    <div className="flex items-center gap-3">
                      <div className="bg-muted flex h-10 w-10 items-center justify-center rounded-lg">
                        <Package className="text-muted-foreground h-5 w-5" />
                      </div>
                      <span className="text-foreground font-medium">{product.name}</span>
                    </div>
                  </td>
                  <td className="text-foreground px-4 py-3 font-mono text-sm">{product.sku}</td>
                  <td className="px-4 py-3">
                    <Badge variant="default" strong={false}>
                      {product.category}
                    </Badge>
                  </td>
                  <td className="text-foreground px-4 py-3 text-sm">{product.seller.name}</td>
                  <td className="text-foreground px-4 py-3 text-right font-semibold">
                    {formatCurrency(product.price)}
                  </td>
                  <td className="text-foreground px-4 py-3 text-right">
                    {product.stock} {product.unit}s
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
                      <button
                        className="hover:bg-muted text-muted-foreground hover:text-foreground rounded p-1.5 transition-colors"
                        onClick={() => setFormModal({ open: true, product })}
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
      />

      {/* Detail Modal */}
      <ProductDetailModal
        isOpen={detailModal.open}
        onClose={() => setDetailModal({ open: false, product: null })}
        product={detailModal.product}
        onEdit={() => {
          setDetailModal({ open: false, product: null });
          setFormModal({ open: true, product: detailModal.product });
        }}
      />
    </div>
  );
}
