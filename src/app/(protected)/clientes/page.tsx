import { createClient } from '@/lib/supabase/server';
import { ClientsList } from './_components/clients-list';

export default async function ClientesPage() {
  const supabase = await createClient();

  const { data: clients } = await supabase
    .from('clients')
    .select('*')
    .eq('active', true)
    .order('created_at', { ascending: false });

  return (
    <div className="p-6 lg:p-8">
      {/* Header */}
      <div className="mb-6">
        <h1 className="text-foreground text-2xl font-bold">Clientes</h1>
        <p className="text-muted-foreground mt-1">
          Gerencie os clientes cadastrados no marketplace
        </p>
      </div>

      <ClientsList initialClients={clients || []} />
    </div>
  );
}
