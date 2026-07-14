# Clean-Up

Prepare o repositório para a próxima aplicação: descarte arquivos específicos do app atual e avalie melhorias de infraestrutura para incorporar na branch main.

---

## Context

This repository follows a **multi-app workflow**:
- **`main` branch**: Contains the reusable infrastructure (commands, rules, templates, helpers, configs, scripts, UI components)
- **Feature branches**: Each branch is a different app built on top of main

When finishing an app, you need to:
1. **Discard** app-specific files (migrations, tests, features, specs)
2. **Evaluate** infrastructure improvements that could benefit future apps
3. **Cherry-pick** approved improvements back to main

---

## Step 0: Verificação de Branch

Verifique se você está em uma feature branch (não main).

**Run:**
```bash
CURRENT_BRANCH=$(git branch --show-current)
echo "Branch atual: $CURRENT_BRANCH"

if [ "$CURRENT_BRANCH" = "main" ]; then
  echo "❌ Você está na main. Execute este comando de uma project branch."
  echo "Project branches follow the pattern: {project-name}-{version}-{feature}-{model}-{cursor}"
  exit 1
fi
```

**Se estiver na main:** Orientar o usuário a fazer checkout para a branch do app que deseja limpar.

---

## Step 1: Buscar Diferenças com Main

Obtenha a lista completa de arquivos modificados em relação à main.

**Run:**
```bash
# Ensure main is up to date
git fetch origin main

# Get all changed files compared to main
git diff --name-status origin/main...HEAD
```

**Store the output** for analysis in subsequent steps.

---

## Step 2: Categorizar Arquivos Modificados

Analise cada arquivo e categorize em uma das seguintes categorias:

### 2.1 Arquivos App-Específicos (Auto-Discard)

| Padrão | Descrição | Ação |
|--------|-----------|------|
| `supabase/migrations/*` | Migrações de banco de dados | 🗑️ Descartar |
| `supabase/seed.sql` (modificações) | Dados de seed do app | 🗑️ Reverter para main |
| `tests/**/*.spec.ts` | Testes E2E do app | 🗑️ Reverter para main |
| `specs/**/*` | Especificações, backlogs e project.json | 🗑️ Descartar |
| `src/app/mockups/**/*` | Mockups de design | 🗑️ Descartar |
| `src/app/(routes)/**/*` | Páginas do app | 🗑️ Descartar |
| `src/app/api/**/*` | API routes do app | 🗑️ Descartar |
| `src/actions/**/*` | Server Actions do app | 🗑️ Descartar |
| `src/components/features/**/*` | Componentes específicos | 🗑️ Descartar |
| `playwright-report/**/*` | Relatórios de teste | 🗑️ Descartar |
| `test-results/**/*` | Resultados de teste | 🗑️ Descartar |
| `src/lib/supabase/database.types.ts` | Tipos gerados | 🗑️ Reverter para main |

> **Note:** Mockups are preserved in the project branch during development (not deleted by `/ship`), but they are app-specific and don't go to main. They remain in the project branch as design documentation.

### 2.2 Arquivos de Infraestrutura (Requer Avaliação)

Estes arquivos **podem beneficiar futuros apps** e devem ser avaliados:

| Padrão | Descrição | Ação |
|--------|-----------|------|
| `.cursor/commands/**/*` | Comandos do agente | 🔍 Avaliar |
| `.cursor/rules/**/*` | Regras do agente | 🔍 Avaliar |
| `templates/**/*` | Templates reutilizáveis | 🔍 Avaliar |
| `scripts/**/*` | Scripts de automação | 🔍 Avaliar |
| `src/components/ui/**/*` | Componentes de UI base | 🔍 Avaliar |
| `src/lib/*.ts` (exceto database.types.ts) | Utilitários compartilhados | 🔍 Avaliar |
| `src/lib/supabase/*.ts` (exceto database.types.ts) | Helpers Supabase | 🔍 Avaliar |
| `public/images/illustrations/**/*` | Ilustrações reutilizáveis | 🔍 Avaliar |
| `public/images/logos/**/*` | Logos reutilizáveis | 🔍 Avaliar |
| `package.json` | Dependências | 🔍 Avaliar |
| `*.config.ts` / `*.config.mjs` | Configurações | 🔍 Avaliar |
| `tsconfig.json` | Config TypeScript | 🔍 Avaliar |
| `README.md` | Documentação | 🔍 Avaliar |

---

## Step 3: Gerar Relatório de Diferenças

Exiba um relatório estruturado para o usuário:

**Output format:**

```markdown
## 📊 Relatório de Clean-Up

**Branch:** {project-name}-{version}-{feature}-{model}-{cursor}
**Arquivos modificados:** [N] arquivos

---

### 🗑️ Arquivos App-Específicos (Auto-Discard)

Estes [N] arquivos serão **descartados automaticamente**:

| Arquivo | Tipo | Status |
|---------|------|--------|
| `supabase/migrations/20241201_create_orders.sql` | Migration | 🗑️ Remover |
| `tests/orders/orders.spec.ts` | Test | 🗑️ Remover |
| `specs/oms/milestone-a-audit/backlog.md` | Spec | 🗑️ Remover |
| `src/app/(routes)/pedidos/page.tsx` | Page | 🗑️ Remover |
| ... | ... | ... |

---

### 🔍 Arquivos de Infraestrutura (Requer Aprovação)

Estes [N] arquivos podem beneficiar futuros apps. Revise cada um:

#### 1. `.cursor/commands/new-command.md` (Novo arquivo)

<details>
<summary>Ver conteúdo</summary>

[Show file content or diff]

</details>

**Recomendação:** [Explicar o que o arquivo faz e se deve ser mantido]
**Decisão:** [ ] Manter  [ ] Descartar

---

#### 2. `src/components/ui/data-table.tsx` (Novo arquivo)

<details>
<summary>Ver conteúdo</summary>

[Show file content or diff]

</details>

**Recomendação:** [Componente de tabela genérico, útil para qualquer app com listagens]
**Decisão:** [ ] Manter  [ ] Descartar

---

#### 3. `package.json` (Modificado)

<details>
<summary>Ver diferenças</summary>

[Show diff]

</details>

**Recomendação:** [Novas dependências: X, Y. Avaliar se são genéricas ou específicas do app]
**Decisão:** [ ] Manter mudanças  [ ] Reverter para main

---
```

---

## Step 4: Solicitar Aprovação do Usuário

Apresente um resumo e aguarde decisões:

**Display:**

```markdown
## ⚡ Resumo de Ações

### Ações Automáticas (não requerem aprovação):
- 🗑️ [N] arquivos app-específicos serão removidos
- 🔄 [N] arquivos serão revertidos para versão da main

### Ações que Requerem sua Decisão:
- 🔍 [N] arquivos de infraestrutura precisam de avaliação

---

### 📝 Suas Decisões

Para cada arquivo de infraestrutura, me diga:
- **"manter"** - Incorporar na main (beneficia futuros apps)
- **"descartar"** - Remover (específico deste app)

Exemplo de resposta:
> "Manter: data-table.tsx, logger changes. Descartar: package.json changes."

Ou responda **"manter todos"** ou **"descartar todos"** para aplicar em lote.

**Aguardando sua decisão...**
```

---

## Step 5: Executar Clean-Up

Após receber aprovação do usuário, execute as ações:

### 5.1 Criar Branch de Clean-Up

```bash
# Create a clean-up branch from current feature branch
git checkout -b cleanup/[app-name]
```

### 5.2 Remover Arquivos App-Específicos

Para cada arquivo categorizado como app-específico:

```bash
# For new files: remove them
git rm [file-path]

# For modified files: restore from main
git checkout origin/main -- [file-path]
```

**Exemplos:**

```bash
# Remove all migrations
git rm -rf supabase/migrations/*

# Restore seed.sql to main version
git checkout origin/main -- supabase/seed.sql

# Remove all tests
git rm -rf tests/

# Remove specs
git rm -rf specs/

# Remove mockups
git rm -rf src/app/mockups/

# Remove feature routes
git rm -rf src/app/\(routes\)/

# Remove API routes
git rm -rf src/app/api/

# Remove actions
git rm -rf src/actions/

# Remove feature components
git rm -rf src/components/features/

# Remove test reports
git rm -rf playwright-report/ test-results/

# Restore database types
git checkout origin/main -- src/lib/supabase/database.types.ts
```

### 5.3 Processar Decisões de Infraestrutura

Para cada arquivo de infraestrutura com decisão "descartar":

```bash
# For new files: remove them
git rm [file-path]

# For modified files: restore from main
git checkout origin/main -- [file-path]
```

Para arquivos com decisão "manter": **não fazer nada** (já estão no estado correto).

### 5.4 Commit do Clean-Up

```bash
git add .
git commit -m "chore: clean up app-specific files from [app-name]"
```

---

## Step 6: Verificar Estado Final

Verifique o estado do repositório após clean-up:

```bash
# Show remaining differences from main
git diff --stat origin/main...HEAD
```

**Expected output:** Apenas arquivos de infraestrutura aprovados pelo usuário.

**Display:**

```markdown
## ✅ Clean-Up Concluído

**Arquivos removidos:** [N]
**Arquivos mantidos:** [N]

### Arquivos de Infraestrutura Preservados:
- `src/components/ui/data-table.tsx`
- `.cursor/commands/new-command.md`
- [outros...]

### Próximos Passos:

1. **Revisar as mudanças:**
   ```bash
   git diff origin/main...HEAD
   ```

2. **Criar PR para main:**
   ```bash
   BRANCH_NAME=$(git branch --show-current)
   PROJECT_NAME=$(echo $BRANCH_NAME | cut -d'-' -f1)
   gh pr create --base main --title "chore: infrastructure improvements from ${PROJECT_NAME}" --body "## Changes\n\n- [list improvements]"
   ```

3. **Após merge, deletar branches:**
   ```bash
   BRANCH_NAME=$(git branch --show-current)
   git branch -D $BRANCH_NAME
   git push origin --delete $BRANCH_NAME
   ```
```

---

## Step 7: Opção de Descarte Total

Se o usuário quiser descartar TUDO (incluindo infraestrutura):

**User triggers with:** "descartar tudo" / "reset completo" / "começar do zero"

```bash
# Simply delete the project branch
BRANCH_NAME=$(git branch --show-current)
git checkout main
git branch -D $BRANCH_NAME
git push origin --delete $BRANCH_NAME
```

**Display:**

```markdown
## 🗑️ Branch Removida

A branch `{project-name}-{version}-{feature}-{model}-{cursor}` foi completamente removida.

Nenhuma mudança foi incorporada na main.

**Para começar um novo app:**
```bash
# Use naming convention: {project-name}-{version}-{feature}-{model}-{cursor}
git checkout -b {new-project}-v1-{feature}-{model}-{cursor}
# Example: git checkout -b crm-v1-auth-claude-0.47
```

Ou use `/design` para começar a projetar o novo app.
```

---

## Mensagens de Output

### Início do Clean-Up

> "Vou analisar as diferenças entre sua branch e a main para identificar o que é específico do app e o que pode beneficiar futuros projetos."

### Após Análise

> "Encontrei [N] arquivos para análise. [N] são específicos do app (serão removidos automaticamente) e [N] são de infraestrutura (preciso da sua decisão)."

### Após Execução

> "Clean-up concluído! Os arquivos de infraestrutura que você aprovou estão prontos para serem incorporados na main. Use o PR para revisão final."

---

## Edge Cases

### Nenhum Arquivo de Infraestrutura

Se não houver arquivos de infraestrutura para avaliar:

```markdown
## ✨ Análise Completa

Todos os [N] arquivos modificados são específicos do app.
Nenhuma melhoria de infraestrutura detectada.

Posso remover todos estes arquivos automaticamente?
- [ ] Sim, limpar tudo
- [ ] Não, quero revisar primeiro
```

### Conflitos com Main

Se houver conflitos ao fazer checkout de arquivos da main:

```markdown
## ⚠️ Conflito Detectado

O arquivo `[file-path]` foi modificado tanto nesta branch quanto na main.

Opções:
1. **Usar versão da main** - Perder mudanças desta branch
2. **Manter versão atual** - Incluir no PR para revisão manual
3. **Resolver manualmente** - Abrir o arquivo e editar

Qual opção prefere?
```

### Branch Muito Divergente

Se a branch tiver muitos commits de diferença:

```markdown
## 📊 Branch com Muitas Mudanças

Esta branch tem [N] commits e [M] arquivos modificados em relação à main.

Recomendo:
1. Fazer o clean-up em etapas (por categoria de arquivo)
2. Revisar as mudanças de infraestrutura com mais cuidado

Quer continuar com a análise completa ou fazer por etapas?
```

---

## Segurança

⚠️ **Este comando NÃO:**
- Deleta a branch original sem confirmação
- Faz push automático para origin
- Modifica a branch main diretamente
- Remove arquivos sem mostrar o que será removido

✅ **Este comando SEMPRE:**
- Cria uma branch de clean-up separada
- Mostra relatório antes de executar ações
- Aguarda aprovação para arquivos de infraestrutura
- Permite reverter facilmente (branch original preservada)

---

## Quick Reference

| Situação | Comando |
|----------|---------|
| Terminou um app, quer limpar | `/clean-up` |
| Quer descartar tudo | "descartar tudo" após análise |
| Quer manter toda infraestrutura | "manter todos" após análise |
| Quer revisar arquivo específico | "mostrar diff de [arquivo]" |
| Quer abortar clean-up | "cancelar" ou Ctrl+C |

---

