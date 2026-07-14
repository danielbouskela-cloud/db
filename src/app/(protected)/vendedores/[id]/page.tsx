import { createClient } from '@/lib/supabase/server';
import { notFound } from 'next/navigation';
import Link from 'next/link';
import { ArrowLeft, Store, Mail, Phone, FileText, Star, Package } from 'lucide-react';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';

interface PageProps {
  params: Promise<{ id: string }>;
}

function formatCurrency(value: number): string {
  return new Intl.NumberFormat('pt-BR', {
    style: 'currency',
    currency: 'BRL',
  }).format(value);
}

export default async function VendedorDetailPage({ params }: PageProps) {
  const { id } = await params;
  const supabase = await createClient();

  const { data: seller } = await supabase.from('sellers').select('*').eq('id', id).single();

  if (!seller) {
    notFound();
  }

  const { data: products } = await supabase
    .from('products')
    .select('*')
    .eq('seller_id', id)
    .eq('active', true)
    .order('name');

  const { count: ordersCount } = await supabase
    .from('orders')
    .select('*', { count: 'exact', head: true })
    .eq('seller_id', id);

  return (
    <div className="p-6 lg:p-8">
      {/* Back button */}
      <Link
        href="/vendedores"
        className="text-muted-foreground hover:text-foreground mb-6 inline-flex items-center gap-2"
      >
        <ArrowLeft className="h-4 w-4" />
        Voltar para vendedores
      </Link>

      <div className="grid gap-6 lg:grid-cols-3">
        {/* Main Info */}
        <div className="space-y-6 lg:col-span-2">
          {/* Header */}
          <div className="bg-card border-border rounded-xl border p-6 shadow-sm">
            <div className="flex items-start gap-4">
              <div className="bg-badge-warning-bg flex h-16 w-16 shrink-0 items-center justify-center rounded-xl">
                <Store className="text-badge-warning-solid-bg h-8 w-8" />
              </div>
              <div className="min-w-0 flex-1">
                <div className="mb-2 flex items-center gap-3">
                  <h1 className="text-foreground truncate text-2xl font-bold">{seller.name}</h1>
                  <div className="bg-badge-warning-bg flex items-center gap-1 rounded-lg px-2 py-1">
                    <Star className="fill-badge-warning-solid-bg text-badge-warning-solid-bg h-4 w-4" />
                    <span className="text-badge-warning-solid-bg font-semibold">
                      {seller.rating?.toFixed(1) || '0.0'}
                    </span>
                  </div>
                </div>
                {seller.category && (
                  <Badge variant="default" strong={false}>
                    {seller.category}
                  </Badge>
                )}
              </div>
            </div>
          </div>

          {/* Products */}
          <div className="bg-card border-border rounded-xl border shadow-sm">
            <div className="border-border flex items-center justify-between border-b p-4">
              <h2 className="text-foreground font-semibold">Produtos ({products?.length || 0})</h2>
              <Button variant="outline" size="sm" disabled>
                Adicionar Produto
              </Button>
            </div>
            <div className="divide-border divide-y">
              {products && products.length > 0 ? (
                products.map((product) => (
                  <div key={product.id} className="flex items-center gap-4 p-4">
                    <div className="bg-badge-info-bg flex h-10 w-10 shrink-0 items-center justify-center rounded-lg">
                      <Package className="text-badge-info-solid-bg h-5 w-5" />
                    </div>
                    <div className="min-w-0 flex-1">
                      <p className="text-foreground truncate font-medium">{product.name}</p>
                      <p className="text-muted-foreground text-sm">
                        SKU: {product.sku} • {product.category}
                      </p>
                    </div>
                    <div className="shrink-0 text-right">
                      <p className="text-foreground font-medium">{formatCurrency(product.price)}</p>
                      <p className="text-muted-foreground text-sm">{product.stock} em estoque</p>
                    </div>
                  </div>
                ))
              ) : (
                <div className="text-muted-foreground p-8 text-center">
                  <Package className="mx-auto mb-2 h-10 w-10 opacity-50" />
                  <p>Nenhum produto cadastrado</p>
                </div>
              )}
            </div>
          </div>
        </div>

        {/* Sidebar */}
        <div className="space-y-6">
          {/* Contact Info */}
          <div className="bg-card border-border rounded-xl border p-5 shadow-sm">
            <h3 className="text-foreground mb-4 font-semibold">Informações de Contato</h3>
            <div className="space-y-3">
              <div className="flex items-center gap-3">
                <Mail className="text-muted-foreground h-4 w-4 shrink-0" />
                <span className="text-foreground truncate text-sm">{seller.email}</span>
              </div>
              {seller.phone && (
                <div className="flex items-center gap-3">
                  <Phone className="text-muted-foreground h-4 w-4 shrink-0" />
                  <span className="text-foreground text-sm">{seller.phone}</span>
                </div>
              )}
              {seller.cnpj && (
                <div className="flex items-center gap-3">
                  <FileText className="text-muted-foreground h-4 w-4 shrink-0" />
                  <span className="text-foreground text-sm">{seller.cnpj}</span>
                </div>
              )}
            </div>
          </div>

          {/* Stats */}
          <div className="bg-card border-border rounded-xl border p-5 shadow-sm">
            <h3 className="text-foreground mb-4 font-semibold">Estatísticas</h3>
            <div className="grid grid-cols-2 gap-4">
              <div className="bg-muted rounded-lg p-3 text-center">
                <p className="text-foreground text-2xl font-bold">{products?.length || 0}</p>
                <p className="text-muted-foreground text-xs">Produtos</p>
              </div>
              <div className="bg-muted rounded-lg p-3 text-center">
                <p className="text-foreground text-2xl font-bold">{ordersCount || 0}</p>
                <p className="text-muted-foreground text-xs">Pedidos</p>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
