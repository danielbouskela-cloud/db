import { createClient } from '@/lib/supabase/server';
import { AuditList } from './_components/audit-list';

export default async function AuditoriaPage() {
  const supabase = await createClient();

  const { data: auditLogs } = await supabase
    .from('audit_logs')
    .select(
      `
      *,
      user:user_profiles(display_name, initials, email)
    `
    )
    .order('created_at', { ascending: false })
    .limit(100);

  return (
    <div className="p-6 lg:p-8">
      {/* Header */}
      <div className="mb-6">
        <h1 className="text-foreground text-2xl font-bold">Auditoria</h1>
        <p className="text-muted-foreground mt-1">
          Histórico completo de alterações em todas as entidades do sistema
        </p>
      </div>

      <AuditList initialLogs={auditLogs || []} />
    </div>
  );
}
