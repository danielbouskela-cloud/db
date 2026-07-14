'use client';

import * as React from 'react';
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
  Trash2,
  Eye,
  ChevronLeft,
  ChevronRight,
  Shield,
  ShieldCheck,
  ShieldAlert,
  Clock,
  KeyRound,
} from 'lucide-react';

// Mock data
interface User {
  id: string;
  name: string;
  email: string;
  phone: string;
  role: 'admin' | 'analyst' | 'viewer';
  status: 'active' | 'inactive' | 'pending';
  lastLogin: string | null;
  createdAt: string;
  createdBy: string;
}

const MOCK_USERS: User[] = [
  {
    id: '1',
    name: 'Maria Silva',
    email: 'maria.silva@cayena.com',
    phone: '(11) 99999-1111',
    role: 'admin',
    status: 'active',
    lastLogin: '2025-12-02T14:30:00',
    createdAt: '2023-01-01',
    createdBy: 'Sistema',
  },
  {
    id: '2',
    name: 'João Santos',
    email: 'joao.santos@cayena.com',
    phone: '(11) 99999-2222',
    role: 'analyst',
    status: 'active',
    lastLogin: '2025-12-02T10:15:00',
    createdAt: '2023-06-15',
    createdBy: 'Maria Silva',
  },
  {
    id: '3',
    name: 'Ana Costa',
    email: 'ana.costa@cayena.com',
    phone: '(11) 99999-3333',
    role: 'analyst',
    status: 'active',
    lastLogin: '2025-12-01T16:45:00',
    createdAt: '2023-09-20',
    createdBy: 'Maria Silva',
  },
  {
    id: '4',
    name: 'Pedro Oliveira',
    email: 'pedro.oliveira@cayena.com',
    phone: '(11) 99999-4444',
    role: 'viewer',
    status: 'inactive',
    lastLogin: '2025-10-15T09:00:00',
    createdAt: '2024-01-10',
    createdBy: 'Maria Silva',
  },
  {
    id: '5',
    name: 'Carla Mendes',
    email: 'carla.mendes@cayena.com',
    phone: '(11) 99999-5555',
    role: 'analyst',
    status: 'pending',
    lastLogin: null,
    createdAt: '2025-11-28',
    createdBy: 'João Santos',
  },
];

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
}: {
  isOpen: boolean;
  onClose: () => void;
  user?: User | null;
}) {
  const isEditing = !!user;

  return (
    <Modal
      isOpen={isOpen}
      onClose={onClose}
      title={isEditing ? 'Editar Usuário' : 'Novo Usuário'}
      className="md:w-[500px]"
      primaryAction={{
        label: isEditing ? 'Salvar' : 'Criar',
        onClick: onClose,
      }}
      secondaryAction={{
        label: 'Cancelar',
        onClick: onClose,
      }}
    >
      <form className="space-y-4">
        {!isEditing && (
          <Banner variant="info">
            O usuário receberá um email com instruções para definir a senha.
          </Banner>
        )}

        <div className="space-y-4">
          <div>
            <label htmlFor="user-name" className="text-foreground mb-1.5 block text-sm font-medium">
              Nome Completo <span className="text-destructive">*</span>
            </label>
            <input
              id="user-name"
              type="text"
              defaultValue={user?.name}
              className="border-input bg-background placeholder:text-muted-foreground focus-visible:ring-ring h-10 w-full rounded-md border px-3 text-sm focus-visible:ring-1 focus-visible:outline-none"
              placeholder="Digite o nome completo"
            />
          </div>

          <div>
            <label htmlFor="user-email" className="text-foreground mb-1.5 block text-sm font-medium">
              Email <span className="text-destructive">*</span>
            </label>
            <input
              id="user-email"
              type="email"
              defaultValue={user?.email}
              className="border-input bg-background placeholder:text-muted-foreground focus-visible:ring-ring h-10 w-full rounded-md border px-3 text-sm focus-visible:ring-1 focus-visible:outline-none"
              placeholder="usuario@empresa.com"
            />
          </div>

          <div>
            <label htmlFor="user-phone" className="text-foreground mb-1.5 block text-sm font-medium">
              Telefone
            </label>
            <input
              id="user-phone"
              type="tel"
              defaultValue={user?.phone}
              className="border-input bg-background placeholder:text-muted-foreground focus-visible:ring-ring h-10 w-full rounded-md border px-3 text-sm focus-visible:ring-1 focus-visible:outline-none"
              placeholder="(00) 00000-0000"
            />
          </div>

          <div>
            <label htmlFor="user-role" className="text-foreground mb-1.5 block text-sm font-medium">
              Perfil <span className="text-destructive">*</span>
            </label>
            <select
              id="user-role"
              defaultValue={user?.role || 'analyst'}
              className="border-input bg-background placeholder:text-muted-foreground focus-visible:ring-ring h-10 w-full rounded-md border px-3 text-sm focus-visible:ring-1 focus-visible:outline-none"
            >
              {Object.entries(roleConfig).map(([key, config]) => (
                <option key={key} value={key}>
                  {config.label} - {config.description}
                </option>
              ))}
            </select>
          </div>

          <div>
            <label htmlFor="user-status" className="text-foreground mb-1.5 block text-sm font-medium">Status</label>
            <select
              id="user-status"
              defaultValue={user?.status || 'pending'}
              className="border-input bg-background placeholder:text-muted-foreground focus-visible:ring-ring h-10 w-full rounded-md border px-3 text-sm focus-visible:ring-1 focus-visible:outline-none"
            >
              <option value="active">Ativo</option>
              <option value="inactive">Inativo</option>
              <option value="pending">Pendente</option>
            </select>
          </div>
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
}: {
  isOpen: boolean;
  onClose: () => void;
  user: User | null;
  onEdit: () => void;
}) {
  if (!user) return null;

  const role = roleConfig[user.role];
  const RoleIcon = role.icon;

  return (
    <Modal
      isOpen={isOpen}
      onClose={onClose}
      title={user.name}
      className="md:w-[500px]"
      primaryAction={{
        label: 'Editar',
        onClick: onEdit,
      }}
      secondaryAction={{
        label: 'Fechar',
        onClick: onClose,
      }}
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
          <div className="flex items-center gap-3">
            <Phone className="text-muted-foreground h-4 w-4" />
            <span className="text-foreground">{user.phone}</span>
          </div>
        </div>

        {/* Activity */}
        <div className="border-border space-y-3 border-t pt-4">
          <div className="flex items-center gap-3">
            <Clock className="text-muted-foreground h-4 w-4" />
            <div>
              <span className="text-muted-foreground text-xs font-medium uppercase tracking-wide">
                Último acesso
              </span>
              <p className="text-foreground">{formatDateTime(user.lastLogin)}</p>
            </div>
          </div>
          <div className="flex items-center gap-3">
            <UserCog className="text-muted-foreground h-4 w-4" />
            <div>
              <span className="text-muted-foreground text-xs font-medium uppercase tracking-wide">
                Criado por
              </span>
              <p className="text-foreground">{user.createdBy}</p>
            </div>
          </div>
        </div>

        {/* Actions */}
        {user.status === 'active' && (
          <div className="border-border border-t pt-4">
            <Button variant="outline" size="sm" className="w-full">
              <KeyRound className="mr-2 h-4 w-4" />
              Resetar Senha
            </Button>
          </div>
        )}
      </div>
    </Modal>
  );
}

export default function UsersPage() {
  const [users] = React.useState(MOCK_USERS);
  const [search, setSearch] = React.useState('');
  const [roleFilter, setRoleFilter] = React.useState('');
  const [formModal, setFormModal] = React.useState<{ open: boolean; user?: User | null }>({
    open: false,
  });
  const [detailModal, setDetailModal] = React.useState<{ open: boolean; user: User | null }>({
    open: false,
    user: null,
  });

  // Filter users
  const filteredUsers = React.useMemo(() => {
    return users.filter(user => {
      if (roleFilter && user.role !== roleFilter) {
        return false;
      }
      if (search) {
        const searchLower = search.toLowerCase();
        return (
          user.name.toLowerCase().includes(searchLower) ||
          user.email.toLowerCase().includes(searchLower)
        );
      }
      return true;
    });
  }, [users, search, roleFilter]);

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
            onChange={e => setSearch(e.target.value)}
          />
        </div>

        <select
          value={roleFilter}
          onChange={e => setRoleFilter(e.target.value)}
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
                <th className="text-muted-foreground px-4 py-3 text-left text-xs font-semibold uppercase tracking-wide">
                  Último Acesso
                </th>
                <th className="text-muted-foreground px-4 py-3 text-right text-xs font-semibold uppercase tracking-wide">
                  Ações
                </th>
              </tr>
            </thead>
            <tbody>
              {filteredUsers.map(user => {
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
                          {user.name
                            .split(' ')
                            .map(w => w[0])
                            .slice(0, 2)
                            .join('')}
                        </div>
                        <div>
                          <p className="text-foreground font-medium">{user.name}</p>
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
                    <td className="text-muted-foreground px-4 py-3 text-sm">
                      {formatDateTime(user.lastLogin)}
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
                        <button
                          className="hover:bg-badge-critical-bg text-muted-foreground hover:text-badge-critical-text rounded p-1.5 transition-colors"
                          aria-label="Excluir"
                        >
                          <Trash2 className="h-4 w-4" />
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
      />
    </div>
  );
}
