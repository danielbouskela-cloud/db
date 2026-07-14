import { requireAuth, canWrite } from '@/lib/auth-utils';
import { listClients } from '@/actions/clients';
import { ClientsPageClient } from '@/components/features/clients/clients-page-client';

export default async function ClientsPage() {
  const user = await requireAuth();
  const hasWriteAccess = canWrite(user);

  // Fetch clients server-side
  const result = await listClients();
  const clients = result.success ? result.data : [];

  return <ClientsPageClient initialClients={clients} canWrite={hasWriteAccess} />;
}
