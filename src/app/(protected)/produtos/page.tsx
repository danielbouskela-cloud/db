import { createClient } from '@/lib/supabase/server';
import { ProductsList } from './_components/products-list';

export default async function ProdutosPage() {
  const supabase = await createClient();

  const { data: products } = await supabase
    .from('products')
    .select(
      `
      *,
      seller:sellers(name)
    `
    )
    .eq('active', true)
    .order('name');

  const { data: sellers } = await supabase
    .from('sellers')
    .select('id, name')
    .eq('active', true)
    .order('name');

  return (
    <div className="p-6 lg:p-8">
      {/* Header */}
      <div className="mb-6">
        <h1 className="text-foreground text-2xl font-bold">Produtos</h1>
        <p className="text-muted-foreground mt-1">Gerencie o catálogo de produtos do marketplace</p>
      </div>

      <ProductsList initialProducts={products || []} sellers={sellers || []} />
    </div>
  );
}
