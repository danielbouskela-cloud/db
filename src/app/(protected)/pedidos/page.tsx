import { createClient } from '@/lib/supabase/server';
import { OrdersView } from './_components/orders-view';

export default async function PedidosPage() {
  const supabase = await createClient();

  const { data: orders } = await supabase
    .from('orders')
    .select(
      `
      *,
      client:clients(id, name, email),
      seller:sellers(id, name),
      analyst:user_profiles(id, display_name, initials),
      order_items(
        id,
        quantity,
        unit_price,
        total,
        product:products(id, name, sku)
      )
    `
    )
    .order('created_at', { ascending: false });

  const { data: analysts } = await supabase
    .from('user_profiles')
    .select('id, display_name, initials')
    .in('role', ['admin', 'analyst'])
    .eq('active', true);

  return (
    <div className="flex h-full flex-col p-6 lg:p-8">
      {/* Header */}
      <div className="mb-6">
        <h1 className="text-foreground text-2xl font-bold">Pedidos</h1>
        <p className="text-muted-foreground mt-1">
          Gerencie e acompanhe todos os pedidos do marketplace
        </p>
      </div>

      <OrdersView initialOrders={orders || []} analysts={analysts || []} />
    </div>
  );
}
