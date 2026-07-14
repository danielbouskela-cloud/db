import { requireAuth } from '@/lib/auth-utils';
import { OMSSidebar } from '@/components/features/oms/sidebar';

export default async function OMSLayout({ children }: { children: React.ReactNode }) {
  const user = await requireAuth();

  return (
    <div className="bg-muted/30 flex min-h-screen">
      <OMSSidebar user={user} />
      <main className="flex-1 pt-14 transition-all duration-300 lg:ml-64 lg:pt-0">{children}</main>
    </div>
  );
}
