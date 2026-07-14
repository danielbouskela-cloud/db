'use client';

import * as React from 'react';
import { useRouter } from 'next/navigation';
import { Button } from '@/components/ui/button';
import { Plus, Search } from 'lucide-react';
import { ClientsList, ClientFormModal } from '@/components/features/clients';
import { getClients, deleteClient } from '@/actions/clients';
import type { Client } from '@/types/clients';

interface ClientsPageClientProps {
  initialClients: Client[];
}

export function ClientsPageClient({ initialClients }: ClientsPageClientProps) {
  const router = useRouter();
  const [clients, setClients] = React.useState<Client[]>(initialClients);
  const [search, setSearch] = React.useState('');
  const [isModalOpen, setIsModalOpen] = React.useState(false);
  const [editingClient, setEditingClient] = React.useState<Client | null>(null);
  const [isDeleting, setIsDeleting] = React.useState(false);

  const refreshClients = React.useCallback(async () => {
    const result = await getClients(search || undefined);
    if (result.success) {
      setClients(result.data);
    }
  }, [search]);

  // Debounced search
  React.useEffect(() => {
    const timer = setTimeout(() => {
      refreshClients();
    }, 300);
    return () => clearTimeout(timer);
  }, [search, refreshClients]);

  const handleEdit = (client: Client) => {
    setEditingClient(client);
    setIsModalOpen(true);
  };

  const handleDelete = async (client: Client) => {
    if (!confirm(`Tem certeza que deseja excluir "${client.name}"?`)) {
      return;
    }

    setIsDeleting(true);
    const result = await deleteClient(client.id);
    setIsDeleting(false);

    if (result.success) {
      refreshClients();
      router.refresh();
    } else {
      alert(result.error);
    }
  };

  const handleModalClose = (open: boolean) => {
    setIsModalOpen(open);
    if (!open) {
      setEditingClient(null);
    }
  };

  const handleSuccess = () => {
    refreshClients();
    router.refresh();
  };

  return (
    <div className="flex h-full flex-col">
      {/* Header */}
      <div className="flex items-center justify-between border-b px-6 py-4">
        <h1 className="text-2xl font-semibold">Clientes</h1>
        <Button onClick={() => setIsModalOpen(true)}>
          <Plus className="mr-2 h-4 w-4" />
          Novo Cliente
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
        <ClientsList clients={clients} onEdit={handleEdit} onDelete={handleDelete} />
      </div>

      {/* Modal */}
      <ClientFormModal
        open={isModalOpen}
        onOpenChange={handleModalClose}
        client={editingClient}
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
