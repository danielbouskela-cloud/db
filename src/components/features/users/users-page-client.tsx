'use client';

import * as React from 'react';
import { useRouter } from 'next/navigation';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Banner } from '@/components/ui/banner';
import { Modal } from '@/components/ui/modal';
import {
  Search,
  Plus,
  UserCog,
  Mail,
  Phone,
  Edit2,
  Eye,
  ChevronLeft,
  ChevronRight,
  Shield,
  ShieldCheck,
  ShieldAlert,
  Clock,
  KeyRound,
  Power,
  PowerOff,
  Loader2,
} from 'lucide-react';
import {
  createUser,
  updateUser,
  deactivateUser,
  activateUser,
  resetUserPassword,
} from '@/actions/users';
import type { UserRole, UserStatus } from '@/actions/auth';

// Types
interface UserWithCreator {
  id: string;
  email: string;
  displayName: string;
  phone: string | null;
  role: UserRole;
  status: UserStatus;
  createdAt: string;
  createdBy: string | null;
  creatorName: string | null;
}

interface UsersPageClientProps {
  initialUsers: UserWithCreator[];
}

// Role config
const roleConfig = {
  admin: {
    label: 'Administrador',
    variant: 'magic' as const,
    icon: ShieldCheck,
    description: 'Acesso total ao sistema',
  },
  analyst: {
    label: 'Analista',
    variant: 'info' as const,
    icon: Shield,
    description: 'Gerencia pedidos e clientes',
  },
  viewer: {
    label: 'Visualizador',
    variant: 'default' as const,
    icon: ShieldAlert,
    description: 'Apenas visualização',
  },
};

// Status config
const statusConfig = {
  active: { label: 'Ativo', variant: 'success' as const },
  inactive: { label: 'Inativo', variant: 'default' as const },
  pending: { label: 'Pendente', variant: 'caution' as const },
};

// Format date
function formatDateTime(date: string | null): string {
  if (!date) return 'Nunca';
  return new Intl.DateTimeFormat('pt-BR', {
    day: '2-digit',
    month: '2-digit',
    year: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
  }).format(new Date(date));
}

// User Form Modal
function UserFormModal({
  isOpen,
  onClose,
  user,
  onSuccess,
}: {
  isOpen: boolean;
  onClose: () => void;
  user?: UserWithCreator | null;
  onSuccess: () => void;
}) {
  const isEditing = !!user;
  const [isLoading, setIsLoading] = React.useState(false);
  const [error, setError] = React.useState<string | null>(null);

  const [formData, setFormData] = React.useState({
    displayName: user?.displayName || '',
    email: user?.email || '',
    phone: user?.phone || '',
    password: '',
    role: (user?.role || 'analyst') as UserRole,
    status: (user?.status || 'active') as UserStatus,
  });

  // Reset form when modal opens/closes
  React.useEffect(() => {
    if (isOpen) {
      setFormData({
        displayName: user?.displayName || '',
        email: user?.email || '',
        phone: user?.phone || '',
        password: '',
        role: (user?.role || 'analyst') as UserRole,
        status: (user?.status || 'active') as UserStatus,
      });
      setError(null);
    }
  }, [isOpen, user]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsLoading(true);
    setError(null);

    try {
      if (isEditing && user) {
        const result = await updateUser(user.id, {
          displayName: formData.displayName,
          phone: formData.phone || undefined,
          role: formData.role,
          status: formData.status,
        });
        if (!result.success) {
          setError(result.error);
          return;
        }
      } else {
        const result = await createUser({
          email: formData.email,
          password: formData.password,
          displayName: formData.displayName,
          phone: formData.phone || undefined,
          role: formData.role,
        });
        if (!result.success) {
          setError(result.error);
          return;
        }
      }
      onSuccess();
      onClose();
    } catch {
      setError('Erro inesperado. Tente novamente.');
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <Modal
      isOpen={isOpen}
      onClose={onClose}
      title={isEditing ? 'Editar Usuário' : 'Novo Usuário'}
      className="md:w-[500px]"
    >
      <form onSubmit={handleSubmit} className="space-y-4">
        {error && (
          <Banner variant="critical">{error}</Banner>
        )}

        {!isEditing && (
          <Banner variant="info">
            O usuário será criado com a senha informada e poderá alterá-la depois.
          </Banner>
        )}

        <div className="space-y-4">
          <div>
            <label htmlFor="user-display-name" className="text-foreground mb-1.5 block text-sm font-medium">
              Nome Completo <span className="text-destructive">*</span>
            </label>
            <input
              id="user-display-name"
              type="text"
              value={formData.displayName}
              onChange={(e) => setFormData({ ...formData, displayName: e.target.value })}
              className="border-input bg-background placeholder:text-muted-foreground focus-visible:ring-ring h-10 w-full rounded-md border px-3 text-sm focus-visible:ring-1 focus-visible:outline-none"
              placeholder="Digite o nome completo"
              required
            />
          </div>

          <div>
            <label htmlFor="user-email-input" className="text-foreground mb-1.5 block text-sm font-medium">
              Email <span className="text-destructive">*</span>
            </label>
            <input
              id="user-email-input"
              type="email"
              value={formData.email}
              onChange={(e) => setFormData({ ...formData, email: e.target.value })}
              disabled={isEditing}
              className="border-input bg-background placeholder:text-muted-foreground focus-visible:ring-ring h-10 w-full rounded-md border px-3 text-sm focus-visible:ring-1 focus-visible:outline-none disabled:opacity-50"
              placeholder="usuario@empresa.com"
              required
            />
          </div>

          {!isEditing && (
            <div>
              <label htmlFor="user-password" className="text-foreground mb-1.5 block text-sm font-medium">
                Senha <span className="text-destructive">*</span>
              </label>
              <input
                id="user-password"
                type="password"
                value={formData.password}
                onChange={(e) => setFormData({ ...formData, password: e.target.value })}
                className="border-input bg-background placeholder:text-muted-foreground focus-visible:ring-ring h-10 w-full rounded-md border px-3 text-sm focus-visible:ring-1 focus-visible:outline-none"
                placeholder="Mínimo 6 caracteres"
                minLength={6}
                required
              />
            </div>
          )}

          <div>
            <label htmlFor="user-phone-input" className="text-foreground mb-1.5 block text-sm font-medium">
              Telefone
            </label>
            <input
              id="user-phone-input"
              type="tel"
              value={formData.phone}
              onChange={(e) => setFormData({ ...formData, phone: e.target.value })}
              className="border-input bg-background placeholder:text-muted-foreground focus-visible:ring-ring h-10 w-full rounded-md border px-3 text-sm focus-visible:ring-1 focus-visible:outline-none"
              placeholder="(00) 00000-0000"
            />
          </div>

          <div>
            <label htmlFor="user-role-select" className="text-foreground mb-1.5 block text-sm font-medium">
              Perfil <span className="text-destructive">*</span>
            </label>
            <select
              id="user-role-select"
              value={formData.role}
              onChange={(e) => setFormData({ ...formData, role: e.target.value as UserRole })}
              className="border-input bg-background placeholder:text-muted-foreground focus-visible:ring-ring h-10 w-full rounded-md border px-3 text-sm focus-visible:ring-1 focus-visible:outline-none"
            >
              {Object.entries(roleConfig).map(([key, config]) => (
                <option key={key} value={key}>
                  {config.label} - {config.description}
                </option>
              ))}
            </select>
          </div>

          {isEditing && (
            <div>
              <label htmlFor="user-status-select" className="text-foreground mb-1.5 block text-sm font-medium">
                Status
              </label>
              <select
                id="user-status-select"
                value={formData.status}
                onChange={(e) => setFormData({ ...formData, status: e.target.value as UserStatus })}
                className="border-input bg-background placeholder:text-muted-foreground focus-visible:ring-ring h-10 w-full rounded-md border px-3 text-sm focus-visible:ring-1 focus-visible:outline-none"
              >
                <option value="active">Ativo</option>
                <option value="inactive">Inativo</option>
                <option value="pending">Pendente</option>
              </select>
            </div>
          )}
        </div>

        <div className="flex justify-end gap-3 pt-4">
          <Button type="button" variant="outline" onClick={onClose} disabled={isLoading}>
            Cancelar
          </Button>
          <Button type="submit" disabled={isLoading}>
            {isLoading && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
            {isEditing ? 'Salvar' : 'Criar'}
          </Button>
        </div>
      </form>
    </Modal>
  );
}

// User Detail Modal
function UserDetailModal({
  isOpen,
  onClose,
  user,
  onEdit,
  onStatusChange,
  onResetPassword,
}: {
  isOpen: boolean;
  onClose: () => void;
  user: UserWithCreator | null;
  onEdit: () => void;
  onStatusChange: (activate: boolean) => void;
  onResetPassword: () => void;
}) {
  const [isChangingStatus, setIsChangingStatus] = React.useState(false);
  const [isResettingPassword, setIsResettingPassword] = React.useState(false);

  if (!user) return null;

  const role = roleConfig[user.role];
  const RoleIcon = role.icon;

  const handleStatusChange = async (activate: boolean) => {
    setIsChangingStatus(true);
    onStatusChange(activate);
    setIsChangingStatus(false);
  };

  const handleResetPassword = async () => {
    setIsResettingPassword(true);
    onResetPassword();
    setIsResettingPassword(false);
  };

  return (
    <Modal
      isOpen={isOpen}
      onClose={onClose}
      title={user.displayName}
      className="md:w-[500px]"
    >
      <div className="space-y-6">
        {/* Status & Role */}
        <div className="flex items-center justify-between">
          <Badge variant={statusConfig[user.status].variant} strong={false}>
            {statusConfig[user.status].label}
          </Badge>
          <Badge variant={role.variant} strong>
            <RoleIcon className="mr-1 h-3 w-3" />
            {role.label}
          </Badge>
        </div>

        {/* Contact */}
        <div className="space-y-3">
          <div className="flex items-center gap-3">
            <Mail className="text-muted-foreground h-4 w-4" />
            <span className="text-foreground">{user.email}</span>
          </div>
          {user.phone && (
            <div className="flex items-center gap-3">
              <Phone className="text-muted-foreground h-4 w-4" />
              <span className="text-foreground">{user.phone}</span>
            </div>
          )}
        </div>

        {/* Activity */}
        <div className="border-border space-y-3 border-t pt-4">
          <div className="flex items-center gap-3">
            <Clock className="text-muted-foreground h-4 w-4" />
            <div>
              <span className="text-muted-foreground text-xs font-medium uppercase tracking-wide">
                Criado em
              </span>
              <p className="text-foreground">{formatDateTime(user.createdAt)}</p>
            </div>
          </div>
          <div className="flex items-center gap-3">
            <UserCog className="text-muted-foreground h-4 w-4" />
            <div>
              <span className="text-muted-foreground text-xs font-medium uppercase tracking-wide">
                Criado por
              </span>
              <p className="text-foreground">{user.creatorName || 'Sistema'}</p>
            </div>
          </div>
        </div>

        {/* Actions */}
        <div className="border-border flex flex-col gap-2 border-t pt-4">
          <Button variant="outline" size="sm" onClick={onEdit} className="w-full">
            <Edit2 className="mr-2 h-4 w-4" />
            Editar
          </Button>
          
          {user.status === 'active' && (
            <Button
              variant="outline"
              size="sm"
              onClick={handleResetPassword}
              disabled={isResettingPassword}
              className="w-full"
            >
              {isResettingPassword ? (
                <Loader2 className="mr-2 h-4 w-4 animate-spin" />
              ) : (
                <KeyRound className="mr-2 h-4 w-4" />
              )}
              Resetar Senha
            </Button>
          )}

          {user.status === 'active' ? (
            <Button
              variant="outline"
              size="sm"
              onClick={() => handleStatusChange(false)}
              disabled={isChangingStatus}
              className="text-badge-critical-text hover:bg-badge-critical-bg w-full"
            >
              {isChangingStatus ? (
                <Loader2 className="mr-2 h-4 w-4 animate-spin" />
              ) : (
                <PowerOff className="mr-2 h-4 w-4" />
              )}
              Desativar
            </Button>
          ) : (
            <Button
              variant="outline"
              size="sm"
              onClick={() => handleStatusChange(true)}
              disabled={isChangingStatus}
              className="text-badge-success-text hover:bg-badge-success-bg w-full"
            >
              {isChangingStatus ? (
                <Loader2 className="mr-2 h-4 w-4 animate-spin" />
              ) : (
                <Power className="mr-2 h-4 w-4" />
              )}
              Ativar
            </Button>
          )}
        </div>
      </div>
    </Modal>
  );
}

export function UsersPageClient({ initialUsers }: UsersPageClientProps) {
  const router = useRouter();
  const [users, setUsers] = React.useState(initialUsers);
  const [search, setSearch] = React.useState('');
  const [roleFilter, setRoleFilter] = React.useState('');
  const [formModal, setFormModal] = React.useState<{
    open: boolean;
    user?: UserWithCreator | null;
  }>({ open: false });
  const [detailModal, setDetailModal] = React.useState<{
    open: boolean;
    user: UserWithCreator | null;
  }>({ open: false, user: null });

  // Filter users
  const filteredUsers = React.useMemo(() => {
    return users.filter((user) => {
      if (roleFilter && user.role !== roleFilter) {
        return false;
      }
      if (search) {
        const searchLower = search.toLowerCase();
        return (
          user.displayName.toLowerCase().includes(searchLower) ||
          user.email.toLowerCase().includes(searchLower)
        );
      }
      return true;
    });
  }, [users, search, roleFilter]);

  const handleSuccess = () => {
    // Refresh the page to get updated data
    router.refresh();
  };

  const handleStatusChange = async (userId: string, activate: boolean) => {
    const result = activate
      ? await activateUser(userId)
      : await deactivateUser(userId);

    if (result.success) {
      setUsers((prev) =>
        prev.map((u) =>
          u.id === userId ? { ...u, status: activate ? 'active' : 'inactive' } : u
        )
      );
      setDetailModal({ open: false, user: null });
    }
  };

  const handleResetPassword = async (userId: string) => {
    await resetUserPassword(userId);
    // Show success toast or notification
    setDetailModal({ open: false, user: null });
  };

  return (
    <div className="flex h-screen flex-col">
      {/* Header */}
      <div className="border-border bg-background flex flex-col gap-4 border-b p-6 lg:flex-row lg:items-center lg:justify-between">
        <div>
          <h1 className="text-foreground text-2xl font-bold">Gestão de Usuários</h1>
          <p className="text-muted-foreground mt-1">
            Gerencie os usuários do sistema (apenas administradores)
          </p>
        </div>
        <Button onClick={() => setFormModal({ open: true })}>
          <Plus className="mr-2 h-4 w-4" />
          Novo Usuário
        </Button>
      </div>

      {/* Info Banner */}
      <div className="bg-background px-6 py-3">
        <Banner variant="info">
          Apenas administradores podem criar e gerenciar usuários. Usuários não podem se
          auto-cadastrar.
        </Banner>
      </div>

      {/* Filters */}
      <div className="border-border bg-background flex flex-wrap items-center gap-3 border-b px-6 py-3">
        <div className="relative flex-1 md:max-w-xs">
          <Search className="text-muted-foreground pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2" />
          <input
            type="text"
            placeholder="Buscar por nome, email..."
            className="border-input bg-background placeholder:text-muted-foreground focus-visible:ring-ring h-9 w-full rounded-md border py-2 pl-9 pr-3 text-sm focus-visible:ring-1 focus-visible:outline-none"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
          />
        </div>

        <select
          value={roleFilter}
          onChange={(e) => setRoleFilter(e.target.value)}
          className="border-input bg-background focus-visible:ring-ring h-9 rounded-md border px-3 text-sm focus-visible:ring-1 focus-visible:outline-none"
        >
          <option value="">Todos os perfis</option>
          {Object.entries(roleConfig).map(([key, config]) => (
            <option key={key} value={key}>
              {config.label}
            </option>
          ))}
        </select>
      </div>

      {/* Table */}
      <div className="flex-1 overflow-auto p-6">
        <div className="bg-card border-border overflow-hidden rounded-lg border shadow-sm">
          <table className="w-full">
            <thead className="bg-muted/50">
              <tr className="border-border border-b">
                <th className="text-muted-foreground px-4 py-3 text-left text-xs font-semibold uppercase tracking-wide">
                  Usuário
                </th>
                <th className="text-muted-foreground px-4 py-3 text-left text-xs font-semibold uppercase tracking-wide">
                  Perfil
                </th>
                <th className="text-muted-foreground px-4 py-3 text-left text-xs font-semibold uppercase tracking-wide">
                  Status
                </th>
                <th className="text-muted-foreground hidden px-4 py-3 text-left text-xs font-semibold uppercase tracking-wide md:table-cell">
                  Criado em
                </th>
                <th className="text-muted-foreground px-4 py-3 text-right text-xs font-semibold uppercase tracking-wide">
                  Ações
                </th>
              </tr>
            </thead>
            <tbody>
              {filteredUsers.map((user) => {
                const role = roleConfig[user.role];
                const RoleIcon = role.icon;
                return (
                  <tr
                    key={user.id}
                    className="border-border hover:bg-muted/50 border-b transition-colors"
                  >
                    <td className="px-4 py-3">
                      <div className="flex items-center gap-3">
                        <div className="bg-btn-primary-bg text-btn-primary-text flex h-10 w-10 items-center justify-center rounded-full text-sm font-semibold">
                          {user.displayName
                            .split(' ')
                            .map((w) => w[0])
                            .slice(0, 2)
                            .join('')
                            .toUpperCase()}
                        </div>
                        <div>
                          <p className="text-foreground font-medium">{user.displayName}</p>
                          <p className="text-muted-foreground text-sm">{user.email}</p>
                        </div>
                      </div>
                    </td>
                    <td className="px-4 py-3">
                      <Badge variant={role.variant} strong={false}>
                        <RoleIcon className="mr-1 h-3 w-3" />
                        {role.label}
                      </Badge>
                    </td>
                    <td className="px-4 py-3">
                      <Badge variant={statusConfig[user.status].variant} strong={false}>
                        {statusConfig[user.status].label}
                      </Badge>
                    </td>
                    <td className="text-muted-foreground hidden px-4 py-3 text-sm md:table-cell">
                      {formatDateTime(user.createdAt)}
                    </td>
                    <td className="px-4 py-3">
                      <div className="flex items-center justify-end gap-1">
                        <button
                          className="hover:bg-muted text-muted-foreground hover:text-foreground rounded p-1.5 transition-colors"
                          onClick={() => setDetailModal({ open: true, user })}
                          aria-label="Ver detalhes"
                        >
                          <Eye className="h-4 w-4" />
                        </button>
                        <button
                          className="hover:bg-muted text-muted-foreground hover:text-foreground rounded p-1.5 transition-colors"
                          onClick={() => setFormModal({ open: true, user })}
                          aria-label="Editar"
                        >
                          <Edit2 className="h-4 w-4" />
                        </button>
                      </div>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
          {filteredUsers.length === 0 && (
            <div className="text-muted-foreground py-12 text-center">
              Nenhum usuário encontrado
            </div>
          )}
        </div>

        {/* Pagination */}
        <div className="mt-4 flex items-center justify-between">
          <span className="text-muted-foreground text-sm">
            Mostrando {filteredUsers.length} de {users.length} usuários
          </span>
          <div className="flex items-center gap-2">
            <button
              className="hover:bg-muted border-border rounded-md border p-2 disabled:opacity-50"
              disabled
              aria-label="Página anterior"
            >
              <ChevronLeft className="h-4 w-4" />
            </button>
            <span className="text-foreground text-sm">1 de 1</span>
            <button
              className="hover:bg-muted border-border rounded-md border p-2 disabled:opacity-50"
              disabled
              aria-label="Próxima página"
            >
              <ChevronRight className="h-4 w-4" />
            </button>
          </div>
        </div>
      </div>

      {/* Form Modal */}
      <UserFormModal
        isOpen={formModal.open}
        onClose={() => setFormModal({ open: false })}
        user={formModal.user}
        onSuccess={handleSuccess}
      />

      {/* Detail Modal */}
      <UserDetailModal
        isOpen={detailModal.open}
        onClose={() => setDetailModal({ open: false, user: null })}
        user={detailModal.user}
        onEdit={() => {
          setDetailModal({ open: false, user: null });
          setFormModal({ open: true, user: detailModal.user });
        }}
        onStatusChange={(activate) => {
          if (detailModal.user) {
            handleStatusChange(detailModal.user.id, activate);
          }
        }}
        onResetPassword={() => {
          if (detailModal.user) {
            handleResetPassword(detailModal.user.id);
          }
        }}
      />
    </div>
  );
}

