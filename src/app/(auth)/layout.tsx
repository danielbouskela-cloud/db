import { redirectIfAuthenticated } from '@/lib/auth-utils';

export default async function AuthLayout({ children }: { children: React.ReactNode }) {
  await redirectIfAuthenticated('/');
  return <>{children}</>;
}
