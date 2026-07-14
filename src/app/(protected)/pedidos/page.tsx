import { Metadata } from 'next';
import { getOrders } from '@/actions/orders';
import { getClients } from '@/actions/clients';
import { getSellers } from '@/actions/sellers';
import { getProducts } from '@/actions/products';
import { OrdersPageClient } from './page-client';

export const metadata: Metadata = {
  title: 'Pedidos | OMS | Cayena',
  description: 'Gerenciamento de pedidos do sistema OMS',
};

export default async function OrdersPage() {
  // Fetch all data in parallel
  const [ordersResult, clientsResult, sellersResult, productsResult] = await Promise.all([
    getOrders(),
    getClients(),
    getSellers(),
    getProducts(),
  ]);

  const orders = ordersResult.success ? ordersResult.data : [];
  const clients = clientsResult.success ? clientsResult.data : [];
  const sellers = sellersResult.success ? sellersResult.data : [];
  const products = productsResult.success ? productsResult.data : [];

  return (
    <OrdersPageClient
      initialOrders={orders}
      clients={clients}
      sellers={sellers}
      products={products}
    />
  );
}
