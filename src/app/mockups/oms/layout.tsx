import type { Metadata } from 'next';
import { OMSLayout } from '@/components/features/oms/oms-layout';

export const metadata: Metadata = {
  title: 'OMS - Backoffice',
  description: 'Sistema de gerenciamento de pedidos para marketplace',
};

export default function Layout({ children }: { children: React.ReactNode }) {
  return <OMSLayout>{children}</OMSLayout>;
}
