import { requireAuth, canWrite } from '@/lib/auth-utils';
import { listSellers } from '@/actions/sellers';
import { SellersPageClient } from '@/components/features/sellers/sellers-page-client';

export default async function SellersPage() {
  const user = await requireAuth();
  const hasWriteAccess = canWrite(user);

  // Fetch sellers server-side
  const result = await listSellers();
  const sellers = result.success ? result.data : [];

  return <SellersPageClient initialSellers={sellers} canWrite={hasWriteAccess} />;
}
