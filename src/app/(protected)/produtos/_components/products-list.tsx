'use client';

import * as React from 'react';
import { Search, Package, Plus, AlertTriangle } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';

interface Product {
  id: string;
  name: string;
  sku: string;
  category: string | null;
  price: number;
  unit: string;
  stock: number;
  seller_id: string;
  seller: { name: string } | null;
}

interface Seller {
  id: string;
  name: string;
}

interface ProductsListProps {
  initialProducts: Product[];
  sellers: Seller[];
}

function formatCurrency(value: number): string {
  return new Intl.NumberFormat('pt-BR', {
    style: 'currency',
    currency: 'BRL',
  }).format(value);
}

export function ProductsList({ initialProducts, sellers }: ProductsListProps) {
  const [searchQuery, setSearchQuery] = React.useState('');
  const [categoryFilter, setCategoryFilter] = React.useState<string | 'all'>('all');
  const [sellerFilter, setSellerFilter] = React.useState<string | 'all'>('all');

  const categories = React.useMemo(() => {
    const cats = new Set(initialProducts.map((p) => p.category).filter(Boolean));
    return Array.from(cats).sort() as string[];
  }, [initialProducts]);

  const filteredProducts = React.useMemo(() => {
    return initialProducts.filter((product) => {
      if (categoryFilter !== 'all' && product.category !== categoryFilter) return false;
      if (sellerFilter !== 'all' && product.seller_id !== sellerFilter) return false;
      if (searchQuery) {
        const query = searchQuery.toLowerCase();
        return (
          product.name.toLowerCase().includes(query) ||
          product.sku.toLowerCase().includes(query) ||
          product.category?.toLowerCase().includes(query)
        );
      }
      return true;
    });
  }, [initialProducts, categoryFilter, sellerFilter, searchQuery]);

  const lowStockCount = initialProducts.filter((p) => p.stock < 50).length;

  return (
    <>
      {/* Search & Filters */}
      <div className="bg-card border-border mb-6 rounded-lg border p-4 shadow-sm">
        <div className="flex flex-col gap-4 lg:flex-row">
          <div className="relative flex-1">
            <Search className="text-muted-foreground absolute top-1/2 left-3 h-4 w-4 -translate-y-1/2" />
            <input
              type="text"
              placeholder="Buscar por nome, SKU ou categoria..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="border-border bg-background text-foreground placeholder:text-muted-foreground focus:ring-ring w-full rounded-lg border py-2 pr-4 pl-10 focus:ring-2 focus:outline-none"
            />
          </div>
          <select
            value={categoryFilter}
            onChange={(e) => setCategoryFilter(e.target.value)}
            className="border-border bg-background text-foreground focus:ring-ring rounded-lg border px-4 py-2 focus:ring-2 focus:outline-none"
          >
            <option value="all">Todas categorias</option>
            {categories.map((cat) => (
              <option key={cat} value={cat}>
                {cat}
              </option>
            ))}
          </select>
          <select
            value={sellerFilter}
            onChange={(e) => setSellerFilter(e.target.value)}
            className="border-border bg-background text-foreground focus:ring-ring rounded-lg border px-4 py-2 focus:ring-2 focus:outline-none"
          >
            <option value="all">Todos vendedores</option>
            {sellers.map((seller) => (
              <option key={seller.id} value={seller.id}>
                {seller.name}
              </option>
            ))}
          </select>
          <Button disabled>
            <Plus className="mr-2 h-4 w-4" />
            Novo Produto
          </Button>
        </div>
      </div>

      {/* Low Stock Alert */}
      {lowStockCount > 0 && (
        <div className="bg-badge-warning-bg border-badge-warning-solid-bg/20 mb-6 flex items-center gap-3 rounded-lg border p-4">
          <AlertTriangle className="text-badge-warning-solid-bg h-5 w-5 shrink-0" />
          <p className="text-foreground text-sm">
            <span className="font-medium">
              {lowStockCount} produto{lowStockCount !== 1 ? 's' : ''}
            </span>{' '}
            com estoque baixo (menos de 50 unidades)
          </p>
        </div>
      )}

      {/* Products Table */}
      <div className="bg-card border-border overflow-hidden rounded-lg border shadow-sm">
        <table className="w-full">
          <thead className="bg-muted/50 border-border border-b">
            <tr>
              <th className="text-muted-foreground px-4 py-3 text-left text-sm font-medium">
                Produto
              </th>
              <th className="text-muted-foreground px-4 py-3 text-left text-sm font-medium">SKU</th>
              <th className="text-muted-foreground px-4 py-3 text-left text-sm font-medium">
                Categoria
              </th>
              <th className="text-muted-foreground px-4 py-3 text-left text-sm font-medium">
                Vendedor
              </th>
              <th className="text-muted-foreground px-4 py-3 text-right text-sm font-medium">
                Preço
              </th>
              <th className="text-muted-foreground px-4 py-3 text-right text-sm font-medium">
                Estoque
              </th>
            </tr>
          </thead>
          <tbody className="divide-border divide-y">
            {filteredProducts.map((product) => {
              const isLowStock = product.stock < 50;
              return (
                <tr key={product.id} className="hover:bg-muted/30 transition-colors">
                  <td className="px-4 py-3">
                    <div className="flex items-center gap-3">
                      <div className="bg-badge-info-bg flex h-9 w-9 shrink-0 items-center justify-center rounded-lg">
                        <Package className="text-badge-info-solid-bg h-4 w-4" />
                      </div>
                      <span className="text-foreground font-medium">{product.name}</span>
                    </div>
                  </td>
                  <td className="text-muted-foreground px-4 py-3 font-mono text-sm">
                    {product.sku}
                  </td>
                  <td className="px-4 py-3">
                    {product.category && (
                      <Badge variant="default" strong={false}>
                        {product.category}
                      </Badge>
                    )}
                  </td>
                  <td className="text-muted-foreground px-4 py-3 text-sm">
                    {product.seller?.name || '-'}
                  </td>
                  <td className="px-4 py-3 text-right">
                    <span className="text-foreground font-medium">
                      {formatCurrency(product.price)}
                    </span>
                    <span className="text-muted-foreground ml-1 text-xs">/{product.unit}</span>
                  </td>
                  <td className="px-4 py-3 text-right">
                    <Badge variant={isLowStock ? 'warning' : 'success'} strong={false}>
                      {isLowStock && <AlertTriangle className="mr-1 h-3 w-3" />}
                      {product.stock}
                    </Badge>
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>

        {filteredProducts.length === 0 && (
          <div className="p-12 text-center">
            <Package className="text-muted-foreground mx-auto mb-4 h-12 w-12" />
            <p className="text-muted-foreground">Nenhum produto encontrado</p>
          </div>
        )}
      </div>
    </>
  );
}
