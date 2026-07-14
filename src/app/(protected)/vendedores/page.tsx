import { createClient } from '@/lib/supabase/server';
import { SellersList } from './_components/sellers-list';

export default async function VendedoresPage() {
  const supabase = await createClient();

  const { data: sellers } = await supabase
    .from('sellers')
    .select('*')
    .eq('active', true)
    .order('created_at', { ascending: false });

  return (
    <div className="p-6 lg:p-8">
      {/* Header */}
      <div className="mb-6">
        <h1 className="text-foreground text-2xl font-bold">Vendedores</h1>
        <p className="text-muted-foreground mt-1">
          Gerencie os fornecedores cadastrados no marketplace
        </p>
      </div>

      <SellersList initialSellers={sellers || []} />
    </div>
  );
}
