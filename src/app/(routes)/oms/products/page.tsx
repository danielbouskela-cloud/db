import { requireAuth, canWrite } from '@/lib/auth-utils';
import { listProducts } from '@/actions/products';
import { listSellers } from '@/actions/sellers';
import { ProductsPageClient } from '@/components/features/products/products-page-client';

export default async function ProductsPage() {
  const user = await requireAuth();
  const hasWriteAccess = canWrite(user);

  // Fetch products and sellers server-side
  const [productsResult, sellersResult] = await Promise.all([listProducts(), listSellers()]);

  const products = productsResult.success ? productsResult.data : [];
  const sellers = sellersResult.success ? sellersResult.data : [];

  return (
    <ProductsPageClient initialProducts={products} sellers={sellers} canWrite={hasWriteAccess} />
  );
}
