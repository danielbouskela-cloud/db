import { Metadata } from 'next';
import { requireAuth } from '@/lib/auth-utils';
import { Sidebar } from '@/components/features/layout';

export const metadata: Metadata = {
  title: 'OMS - Sistema de Gerenciamento de Pedidos',
  description: 'Gerencie pedidos, clientes, vendedores e produtos do marketplace',
};

export default async function ProtectedLayout({ children }: { children: React.ReactNode }) {
  // Require authentication for all protected routes
  const user = await requireAuth();

  return (
    <div className="bg-background flex h-screen">
      <Sidebar
        user={{
          displayName: user.displayName,
          email: user.email,
          role: user.role,
        }}
      />
      <main className="flex flex-1 flex-col overflow-hidden">{children}</main>
    </div>
  );
}
