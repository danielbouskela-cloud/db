import { Suspense } from 'react';
import { requireAuth, canWrite } from '@/lib/auth-utils';
import { listOrders } from '@/actions/orders';
import { OrdersPageClient } from '@/components/features/orders/orders-page-client';

async function OrdersPageContent() {
  const user = await requireAuth();
  const hasWriteAccess = canWrite(user);

  // Fetch orders server-side
  const ordersResult = await listOrders();
  const orders = ordersResult.success ? ordersResult.data : [];

  return <OrdersPageClient initialOrders={orders} canWrite={hasWriteAccess} />;
}

export default function OrdersPage() {
  return (
    <Suspense fallback={<div className="p-6">Carregando...</div>}>
      <OrdersPageContent />
    </Suspense>
  );
}
