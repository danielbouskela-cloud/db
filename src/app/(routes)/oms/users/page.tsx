import { requireAdmin } from '@/lib/auth-utils';
import { listUsers } from '@/actions/users';
import { UsersPageClient } from '@/components/features/users/users-page-client';

export default async function UsersPage() {
  // Require admin access
  await requireAdmin();

  // Fetch users server-side
  const result = await listUsers();

  const users = result.success ? result.data : [];

  return <UsersPageClient initialUsers={users} />;
}
