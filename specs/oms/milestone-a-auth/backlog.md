# Milestone A: Auth & Users

## Feature Story

**Como** administrador do sistema OMS  
**Quero** gerenciar usuários com diferentes perfis de acesso  
**Para** controlar quem pode acessar e operar o sistema

### Contexto
- Sistema não permite auto-cadastro (apenas admins criam usuários)
- Três perfis de acesso: Admin, Analista, Visualizador
- Usuários podem ter status: Ativo, Inativo, Pendente
- Cada ação de usuário deve ser rastreável (created_by)

---

## Acceptance Criteria

### AC1: Login de Usuário
- [ ] Usuário pode fazer login com email e senha
- [ ] Após login bem-sucedido, redireciona para dashboard
- [ ] Credenciais inválidas mostram mensagem de erro clara
- [ ] Sessão persiste após refresh da página

### AC2: Proteção de Rotas
- [ ] Rotas `/oms/*` são protegidas (requerem autenticação)
- [ ] Usuário não autenticado é redirecionado para `/login`
- [ ] Após login, usuário volta para rota original pretendida

### AC3: Gestão de Usuários (Admin Only)
- [ ] Apenas admins podem acessar `/oms/users`
- [ ] Admin pode listar todos os usuários do sistema
- [ ] Admin pode criar novo usuário com: nome, email, telefone, perfil
- [ ] Admin pode editar dados de usuário existente
- [ ] Admin pode desativar (não deletar) usuário
- [ ] Admin pode resetar senha de usuário

### AC4: Perfis de Acesso
- [ ] **Admin**: Acesso total (incluindo gestão de usuários)
- [ ] **Analista**: Acesso a pedidos, clientes, vendedores, produtos (CRUD)
- [ ] **Visualizador**: Apenas leitura de pedidos, clientes, vendedores, produtos

### AC5: Logout
- [ ] Usuário pode fazer logout de qualquer página
- [ ] Após logout, sessão é encerrada e redireciona para login

---

## Technical Tasks

### Task 1: Database Migration - User Profiles Extended
**Files:** `supabase/migrations/[timestamp]_create_user_profiles.sql`

- [ ] Criar enum `user_role` (admin, analyst, viewer)
- [ ] Criar enum `user_status` (active, inactive, pending)
- [ ] Criar tabela `user_profiles` com campos:
  - `id` (UUID, PK, FK para auth.users)
  - `display_name` (TEXT)
  - `phone` (TEXT, nullable)
  - `role` (user_role, default 'analyst')
  - `status` (user_status, default 'pending')
  - `created_by` (UUID, FK para user_profiles, nullable)
  - `created_at`, `updated_at` (TIMESTAMPTZ)
- [ ] Trigger para auto-criar profile no signup
- [ ] Trigger para updated_at

### Task 2: RLS Policies
**Files:** `supabase/migrations/[timestamp]_create_user_profiles.sql`

- [ ] Policy: Admins podem ver todos os profiles
- [ ] Policy: Admins podem inserir novos profiles
- [ ] Policy: Admins podem atualizar qualquer profile
- [ ] Policy: Usuários podem ver e atualizar seu próprio profile
- [ ] Policy: Ninguém pode deletar profiles (soft delete via status)

### Task 3: Seed Data
**Files:** `supabase/seed.sql`

- [ ] Seed admin user: `admin@cayena.com` / `123456`
- [ ] Seed analyst user: `analyst@cayena.com` / `123456`
- [ ] Seed viewer user: `viewer@cayena.com` / `123456`

### Task 4: Auth Server Actions
**Files:** `src/actions/auth.ts`

- [ ] Copiar template de auth e customizar
- [ ] `signIn(email, password)` - Login
- [ ] `signOut()` - Logout
- [ ] `getCurrentUser()` - Buscar usuário atual com profile
- [ ] Remover `signUp` público (admin-only)

### Task 5: User Management Server Actions
**Files:** `src/actions/users.ts`

- [ ] `listUsers()` - Listar todos usuários (admin only)
- [ ] `getUserById(id)` - Buscar usuário por ID
- [ ] `createUser(data)` - Criar usuário (admin only)
- [ ] `updateUser(id, data)` - Atualizar usuário (admin only)
- [ ] `deactivateUser(id)` - Desativar usuário (admin only)
- [ ] `resetUserPassword(id)` - Enviar email de reset (admin only)

### Task 6: Auth Utilities
**Files:** `src/lib/auth-utils.ts`

- [ ] `requireAuth()` - Server Component helper (redirect if not auth)
- [ ] `requireAdmin()` - Server Component helper (require admin role)
- [ ] `getOptionalUser()` - Server Component helper (get user or null)

### Task 7: Middleware - Route Protection
**Files:** `src/lib/supabase/middleware-auth.ts`, `src/proxy.ts`

- [ ] Configurar rotas protegidas: `/oms/*`
- [ ] Configurar rotas públicas: `/login`
- [ ] Redirect para `/login` se não autenticado
- [ ] Redirect para `/oms` após login bem-sucedido

### Task 8: Login Page
**Files:** `src/app/(auth)/login/page.tsx`

- [ ] Form com email e senha
- [ ] Validação client-side
- [ ] Mensagens de erro
- [ ] Redirect após sucesso

### Task 9: OMS Layout with Auth
**Files:** `src/app/(routes)/oms/layout.tsx`

- [ ] Verificar autenticação no layout
- [ ] Sidebar com user info
- [ ] Menu de logout
- [ ] Navegação baseada em role

### Task 10: Users Management Page
**Files:** `src/app/(routes)/oms/users/page.tsx`, `src/components/features/users/*`

- [ ] Listagem de usuários (tabela)
- [ ] Busca por nome/email
- [ ] Modal de criação de usuário
- [ ] Modal de edição de usuário
- [ ] Modal de detalhes de usuário
- [ ] Ação de desativar usuário
- [ ] Ação de resetar senha
- [ ] Proteção admin-only

### Task 11: E2E Tests
**Files:** `tests/e2e/auth.spec.ts`, `tests/e2e/users.spec.ts`

- [ ] Test: Login com credenciais válidas
- [ ] Test: Login com credenciais inválidas
- [ ] Test: Proteção de rotas (redirect para login)
- [ ] Test: Logout
- [ ] Test: Admin pode listar usuários
- [ ] Test: Admin pode criar usuário
- [ ] Test: Non-admin não pode acessar /oms/users

---

## Definition of Done

- [ ] Todos os acceptance criteria passando
- [ ] Testes E2E passando
- [ ] Código revisado (sem lint errors)
- [ ] Usuário pode fazer login/logout
- [ ] Admin pode gerenciar usuários
- [ ] Rotas protegidas funcionando

