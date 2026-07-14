import { createClient } from '@/lib/supabase/server';
import { requireAuth } from '@/lib/auth-utils';
import { redirect } from 'next/navigation';
import { UsersList } from './_components/users-list';

export default async function UsuariosPage() {
  const user = await requireAuth();

  // Only admins can access this page
  if (user.role !== 'admin') {
    redirect('/');
  }

  const supabase = await createClient();

  const { data: users } = await supabase
    .from('user_profiles')
    .select('*')
    .order('created_at', { ascending: false });

  return (
    <div className="p-6 lg:p-8">
      {/* Header */}
      <div className="mb-6">
        <h1 className="text-foreground text-2xl font-bold">Usuários</h1>
        <p className="text-muted-foreground mt-1">Gerencie os usuários que operam o sistema</p>
      </div>

      <UsersList initialUsers={users || []} currentUserId={user.id} />
    </div>
  );
}
