import { Metadata } from 'next';
import { cookies } from 'next/headers';
import { redirect } from 'next/navigation';
import { AuthForm } from '@/components/features/auth/auth-form';

// Auth token cookie name (must match cayena-auth.ts)
const AUTH_TOKEN_KEY = 'cayena_access_token';

export const metadata: Metadata = {
  title: 'Entrar | Motor de Crédito',
  description: 'Faça login na sua conta',
};

interface LoginPageProps {
  searchParams: Promise<{ redirectTo?: string }>;
}

export default async function LoginPage({ searchParams }: LoginPageProps) {
  const params = await searchParams;

  // Check if already authenticated via cookie
  const cookieStore = await cookies();
  const authToken = cookieStore.get(AUTH_TOKEN_KEY)?.value;

  if (authToken) {
    redirect(params.redirectTo || '/');
  }

  return (
    <main className="bg-background flex min-h-screen items-center justify-center px-4">
      <div className="w-full max-w-md space-y-6">
        <div className="text-center">
          <h1 className="text-foreground text-2xl font-bold">Bem-vindo de volta</h1>
          <p className="text-muted-foreground mt-2 text-sm">Entre na sua conta para continuar</p>
        </div>

        <div className="border-border bg-card rounded-lg border p-6">
          <AuthForm redirectTo={params.redirectTo || '/'} />
        </div>
      </div>
    </main>
  );
}
