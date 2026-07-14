import { Metadata } from 'next';

export const metadata: Metadata = {
  title: 'Login | OMS',
  description: 'Acesse o sistema de gerenciamento de pedidos',
};

export default function AuthLayout({ children }: { children: React.ReactNode }) {
  return (
    <div className="bg-background flex min-h-screen items-center justify-center p-4">
      {children}
    </div>
  );
}
