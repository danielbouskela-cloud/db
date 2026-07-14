import { Metadata } from 'next';
import { getSellers } from '@/actions/sellers';
import { SellersPageClient } from './page-client';

export const metadata: Metadata = {
  title: 'Vendedores | OMS | Cayena',
  description: 'Gerenciamento de vendedores do sistema OMS',
};

export default async function SellersPage() {
  const result = await getSellers();

  const sellers = result.success ? result.data : [];

  return <SellersPageClient initialSellers={sellers} />;
}
