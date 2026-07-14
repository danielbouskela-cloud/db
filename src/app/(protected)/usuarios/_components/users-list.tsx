'use client';

import * as React from 'react';
import { Search, User, Shield, UserCog, UserCheck } from 'lucide-react';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';

interface UserProfile {
  id: string;
  display_name: string | null;
  email: string | null;
  role: 'admin' | 'analyst' | 'operator';
  initials: string | null;
  active: boolean;
  created_at: string;
}

interface UsersListProps {
  initialUsers: UserProfile[];
  currentUserId: string;
}

const ROLE_CONFIG = {
  admin: { label: 'Admin', icon: Shield, variant: 'critical' as const },
  analyst: { label: 'Analista', icon: UserCog, variant: 'info' as const },
  operator: { label: 'Operador', icon: UserCheck, variant: 'default' as const },
};

export function UsersList({ initialUsers, currentUserId }: UsersListProps) {
  const [searchQuery, setSearchQuery] = React.useState('');

  const filteredUsers = React.useMemo(() => {
    return initialUsers.filter((user) => {
      if (searchQuery) {
        const query = searchQuery.toLowerCase();
        return (
          user.display_name?.toLowerCase().includes(query) ||
          user.email?.toLowerCase().includes(query)
        );
      }
      return true;
    });
  }, [initialUsers, searchQuery]);

  return (
    <>
      {/* Search */}
      <div className="bg-card border-border mb-6 rounded-lg border p-4 shadow-sm">
        <div className="flex flex-col gap-4 sm:flex-row">
          <div className="relative flex-1">
            <Search className="text-muted-foreground absolute top-1/2 left-3 h-4 w-4 -translate-y-1/2" />
            <input
              type="text"
              placeholder="Buscar por nome ou email..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="border-border bg-background text-foreground placeholder:text-muted-foreground focus:ring-ring w-full rounded-lg border py-2 pr-4 pl-10 focus:ring-2 focus:outline-none"
            />
          </div>
          <Button disabled>Novo Usuário</Button>
        </div>
      </div>

      {/* Stats */}
      <div className="mb-6 grid grid-cols-3 gap-4">
        {Object.entries(ROLE_CONFIG).map(([key, config]) => {
          const count = initialUsers.filter((u) => u.role === key && u.active).length;
          return (
            <div key={key} className="bg-card border-border rounded-lg border p-4 shadow-sm">
              <div className="flex items-center gap-3">
                <div className="bg-muted rounded-lg p-2">
                  <config.icon className="text-muted-foreground h-4 w-4" />
                </div>
                <div>
                  <p className="text-foreground text-2xl font-bold">{count}</p>
                  <p className="text-muted-foreground text-xs">{config.label}s ativos</p>
                </div>
              </div>
            </div>
          );
        })}
      </div>

      {/* Users Table */}
      <div className="bg-card border-border overflow-hidden rounded-lg border shadow-sm">
        <table className="w-full">
          <thead className="bg-muted/50 border-border border-b">
            <tr>
              <th className="text-muted-foreground px-4 py-3 text-left text-sm font-medium">
                Usuário
              </th>
              <th className="text-muted-foreground px-4 py-3 text-left text-sm font-medium">
                Email
              </th>
              <th className="text-muted-foreground px-4 py-3 text-left text-sm font-medium">
                Função
              </th>
              <th className="text-muted-foreground px-4 py-3 text-left text-sm font-medium">
                Status
              </th>
            </tr>
          </thead>
          <tbody className="divide-border divide-y">
            {filteredUsers.map((user) => {
              const roleConfig = ROLE_CONFIG[user.role];
              const isCurrentUser = user.id === currentUserId;
              return (
                <tr key={user.id} className="hover:bg-muted/30 transition-colors">
                  <td className="px-4 py-3">
                    <div className="flex items-center gap-3">
                      <div className="bg-btn-primary-bg text-btn-primary-text flex h-9 w-9 items-center justify-center rounded-full text-sm font-semibold">
                        {user.initials || <User className="h-4 w-4" />}
                      </div>
                      <div>
                        <p className="text-foreground font-medium">
                          {user.display_name || 'Sem nome'}
                          {isCurrentUser && (
                            <span className="text-muted-foreground ml-2 text-xs">(você)</span>
                          )}
                        </p>
                      </div>
                    </div>
                  </td>
                  <td className="text-muted-foreground px-4 py-3 text-sm">{user.email}</td>
                  <td className="px-4 py-3">
                    <Badge variant={roleConfig.variant} strong={false}>
                      <roleConfig.icon className="mr-1 h-3 w-3" />
                      {roleConfig.label}
                    </Badge>
                  </td>
                  <td className="px-4 py-3">
                    <Badge variant={user.active ? 'success' : 'default'} strong={false}>
                      {user.active ? 'Ativo' : 'Inativo'}
                    </Badge>
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>

        {filteredUsers.length === 0 && (
          <div className="p-12 text-center">
            <User className="text-muted-foreground mx-auto mb-4 h-12 w-12" />
            <p className="text-muted-foreground">Nenhum usuário encontrado</p>
          </div>
        )}
      </div>
    </>
  );
}
