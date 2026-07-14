import { Metadata } from 'next';
import { getUsers, getCurrentUser } from '@/actions/users';
import { FeedbackState } from '@/components/ui/feedback-state';
import { UsersPageClient } from './page-client';

export const metadata: Metadata = {
  title: 'Usuários | OMS',
  description: 'Gerenciamento de usuários do sistema OMS',
};

export default async function UsersPage() {
  // Check if current user is admin
  const currentUserResult = await getCurrentUser();

  if (!currentUserResult.success || !currentUserResult.data) {
    return (
      <FeedbackState
        type="error"
        title="Não autenticado"
        description="Você precisa estar logado para acessar esta página."
      />
    );
  }

  if (currentUserResult.data.role !== 'admin') {
    return (
      <FeedbackState
        type="error"
        title="Acesso negado"
        description="Esta página é visível apenas para administradores."
      />
    );
  }

  // Fetch users
  const usersResult = await getUsers();

  if (!usersResult.success) {
    return (
      <FeedbackState
        type="error"
        title="Erro ao carregar usuários"
        description={usersResult.error}
      />
    );
  }

  return <UsersPageClient initialUsers={usersResult.data} />;
}
