import { requireAuth } from '@/lib/auth-utils';
import { Sidebar } from './_components/sidebar';

export default async function ProtectedLayout({ children }: { children: React.ReactNode }) {
  const user = await requireAuth();

  return (
    <div className="bg-background flex h-screen">
      <Sidebar user={user} />
      <main className="flex-1 overflow-auto">{children}</main>
    </div>
  );
}
