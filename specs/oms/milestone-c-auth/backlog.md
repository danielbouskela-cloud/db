# Milestone C: Auth - Backlog

## Feature Story

**Como** usuário do sistema,
**Quero** fazer login com email e senha,
**Para que** eu possa acessar as funcionalidades protegidas do sistema.

---

## Acceptance Criteria

### AC1: Template de auth instalado
- [ ] Tabela `user_profiles` criada (do template)
- [ ] Server Actions de auth funcionando
- [ ] Componentes AuthForm e UserMenu disponíveis

### AC2: Login funciona
- [ ] Rota `/login` renderiza formulário
- [ ] Login com `admin@cayena.com` / `123456` funciona
- [ ] Após login, redireciona para dashboard
- [ ] Erro de credenciais mostra mensagem amigável

### AC3: Rotas protegidas
- [ ] Acesso a `/` sem auth redireciona para `/login`
- [ ] Acesso a `/pedidos`, `/clientes`, etc. requer auth
- [ ] `/login` redireciona para `/` se já autenticado

### AC4: Logout funciona
- [ ] Sidebar mostra avatar e nome do usuário
- [ ] Botão "Sair" faz logout
- [ ] Após logout, redireciona para `/login`

### AC5: Integração com oms_users
- [ ] Ao criar user_profile, cria oms_user automaticamente
- [ ] Role default é 'operator'

---

## Technical Tasks

1. Copiar template: migrations, actions, components
2. Criar trigger: user_profile → oms_user
3. Adaptar seed com usuários do sistema
4. Page: `/login` com AuthForm
5. Layout: sidebar com UserMenu
6. Middleware: proteger rotas
7. E2E Test: login, logout, acesso protegido
