import { Metadata } from 'next';
import { getProducts } from '@/actions/products';
import { ProductsPageClient } from './page-client';

export const metadata: Metadata = {
  title: 'Produtos | OMS | Cayena',
  description: 'Catálogo de produtos do sistema OMS',
};

export default async function ProductsPage() {
  const result = await getProducts();

  const products = result.success ? result.data : [];

  return <ProductsPageClient initialProducts={products} />;
}
