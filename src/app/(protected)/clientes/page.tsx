import { Metadata } from 'next';
import { getClients } from '@/actions/clients';
import { ClientsPageClient } from './page-client';

export const metadata: Metadata = {
  title: 'Clientes | OMS | Cayena',
  description: 'Gerenciamento de clientes do sistema OMS',
};

export default async function ClientsPage() {
  const result = await getClients();

  const clients = result.success ? result.data : [];

  return <ClientsPageClient initialClients={clients} />;
}
