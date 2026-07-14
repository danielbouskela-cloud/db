'use client';

import * as React from 'react';
import { useRouter } from 'next/navigation';
import { Button } from '@/components/ui/button';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import { Plus, Search } from 'lucide-react';
import { ProductsList, ProductFormModal } from '@/components/features/products';
import { getProducts, deleteProduct } from '@/actions/products';
import type { Product } from '@/types/products';
import { PRODUCT_CATEGORIES } from '@/types/products';

interface ProductsPageClientProps {
  initialProducts: Product[];
}

export function ProductsPageClient({ initialProducts }: ProductsPageClientProps) {
  const router = useRouter();
  const [products, setProducts] = React.useState<Product[]>(initialProducts);
  const [search, setSearch] = React.useState('');
  const [category, setCategory] = React.useState<string>('');
  const [isModalOpen, setIsModalOpen] = React.useState(false);
  const [editingProduct, setEditingProduct] = React.useState<Product | null>(null);
  const [isDeleting, setIsDeleting] = React.useState(false);

  const refreshProducts = React.useCallback(async () => {
    const result = await getProducts(search || undefined, category || undefined);
    if (result.success) {
      setProducts(result.data);
    }
  }, [search, category]);

  // Debounced search
  React.useEffect(() => {
    const timer = setTimeout(() => {
      refreshProducts();
    }, 300);
    return () => clearTimeout(timer);
  }, [search, category, refreshProducts]);

  const handleEdit = (product: Product) => {
    setEditingProduct(product);
    setIsModalOpen(true);
  };

  const handleDelete = async (product: Product) => {
    if (!confirm(`Tem certeza que deseja excluir "${product.name}"?`)) {
      return;
    }

    setIsDeleting(true);
    const result = await deleteProduct(product.id);
    setIsDeleting(false);

    if (result.success) {
      refreshProducts();
      router.refresh();
    } else {
      alert(result.error);
    }
  };

  const handleModalClose = (open: boolean) => {
    setIsModalOpen(open);
    if (!open) {
      setEditingProduct(null);
    }
  };

  const handleSuccess = () => {
    refreshProducts();
    router.refresh();
  };

  return (
    <div className="flex h-full flex-col">
      {/* Header */}
      <div className="flex items-center justify-between border-b px-6 py-4">
        <h1 className="text-2xl font-semibold">Produtos</h1>
        <Button onClick={() => setIsModalOpen(true)}>
          <Plus className="mr-2 h-4 w-4" />
          Novo Produto
        </Button>
      </div>

      {/* Filters */}
      <div className="flex flex-wrap items-center gap-4 border-b px-6 py-3">
        <div className="relative max-w-sm min-w-[200px] flex-1">
          <Search className="text-muted-foreground absolute top-1/2 left-3 h-4 w-4 -translate-y-1/2" />
          <input
            type="text"
            placeholder="Buscar por nome ou SKU..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="border-border bg-background text-foreground placeholder:text-muted-foreground focus:ring-ring h-10 w-full rounded-lg border pr-3 pl-10 text-sm focus:ring-2 focus:outline-none"
          />
        </div>

        <Select value={category} onValueChange={setCategory}>
          <SelectTrigger className="w-[180px]">
            <SelectValue placeholder="Todas categorias" />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="">Todas categorias</SelectItem>
            {PRODUCT_CATEGORIES.map((cat) => (
              <SelectItem key={cat} value={cat}>
                {cat}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
      </div>

      {/* Content */}
      <div className="flex-1 overflow-auto p-6">
        <ProductsList products={products} onEdit={handleEdit} onDelete={handleDelete} />
      </div>

      {/* Modal */}
      <ProductFormModal
        open={isModalOpen}
        onOpenChange={handleModalClose}
        product={editingProduct}
        onSuccess={handleSuccess}
      />

      {/* Loading overlay for delete */}
      {isDeleting && (
        <div className="bg-background/80 fixed inset-0 z-50 flex items-center justify-center">
          <p className="text-muted-foreground">Excluindo...</p>
        </div>
      )}
    </div>
  );
}
