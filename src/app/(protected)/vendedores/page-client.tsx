'use client';

import * as React from 'react';
import { useRouter } from 'next/navigation';
import { Button } from '@/components/ui/button';
import { Plus, Search } from 'lucide-react';
import { SellersList, SellerFormModal } from '@/components/features/sellers';
import { getSellers, deleteSeller } from '@/actions/sellers';
import type { Seller } from '@/types/sellers';

interface SellersPageClientProps {
  initialSellers: Seller[];
}

export function SellersPageClient({ initialSellers }: SellersPageClientProps) {
  const router = useRouter();
  const [sellers, setSellers] = React.useState<Seller[]>(initialSellers);
  const [search, setSearch] = React.useState('');
  const [isModalOpen, setIsModalOpen] = React.useState(false);
  const [editingSeller, setEditingSeller] = React.useState<Seller | null>(null);
  const [isDeleting, setIsDeleting] = React.useState(false);

  const refreshSellers = React.useCallback(async () => {
    const result = await getSellers(search || undefined);
    if (result.success) {
      setSellers(result.data);
    }
  }, [search]);

  // Debounced search
  React.useEffect(() => {
    const timer = setTimeout(() => {
      refreshSellers();
    }, 300);
    return () => clearTimeout(timer);
  }, [search, refreshSellers]);

  const handleEdit = (seller: Seller) => {
    setEditingSeller(seller);
    setIsModalOpen(true);
  };

  const handleDelete = async (seller: Seller) => {
    if (!confirm(`Tem certeza que deseja excluir "${seller.name}"?`)) {
      return;
    }

    setIsDeleting(true);
    const result = await deleteSeller(seller.id);
    setIsDeleting(false);

    if (result.success) {
      refreshSellers();
      router.refresh();
    } else {
      alert(result.error);
    }
  };

  const handleModalClose = (open: boolean) => {
    setIsModalOpen(open);
    if (!open) {
      setEditingSeller(null);
    }
  };

  const handleSuccess = () => {
    refreshSellers();
    router.refresh();
  };

  return (
    <div className="flex h-full flex-col">
      {/* Header */}
      <div className="flex items-center justify-between border-b px-6 py-4">
        <h1 className="text-2xl font-semibold">Vendedores</h1>
        <Button onClick={() => setIsModalOpen(true)}>
          <Plus className="mr-2 h-4 w-4" />
          Novo Vendedor
        </Button>
      </div>

      {/* Search */}
      <div className="border-b px-6 py-3">
        <div className="relative max-w-sm">
          <Search className="text-muted-foreground absolute top-1/2 left-3 h-4 w-4 -translate-y-1/2" />
          <input
            type="text"
            placeholder="Buscar por nome, CNPJ ou email..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="border-border bg-background text-foreground placeholder:text-muted-foreground focus:ring-ring h-10 w-full rounded-lg border pr-3 pl-10 text-sm focus:ring-2 focus:outline-none"
          />
        </div>
      </div>

      {/* Content */}
      <div className="flex-1 overflow-auto p-6">
        <SellersList sellers={sellers} onEdit={handleEdit} onDelete={handleDelete} />
      </div>

      {/* Modal */}
      <SellerFormModal
        open={isModalOpen}
        onOpenChange={handleModalClose}
        seller={editingSeller}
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
