# Build Feature / Construir Funcionalidade

## Language / Idioma
Detect the user's language from their messages. Respond in **English** or **Portuguese (pt-BR)** accordingly.

**IMPORTANT**: All code, commits, branch names, file names, comments, and technical artifacts must ALWAYS be in English, regardless of the conversation language.

---

## Overview / Visão Geral
**EN:** Implement the feature following Test-Driven Development (TDD). We write tests first, then make them pass.

**PT:** Implemente a funcionalidade seguindo Desenvolvimento Orientado a Testes (TDD). Escrevemos os testes primeiro, depois fazemos eles passarem.

---

## Inputs / Entradas
- The specification from `/plan` (in `specs/[feature-name].md`)
- A especificação do `/plan` (em `specs/[nome-da-funcionalidade].md`)
- The mockup from `/design` (in `src/app/mockups/[feature-name]/`)
- O protótipo do `/design` (em `src/app/mockups/[nome-da-funcionalidade]/`)

---

## Steps / Etapas

### 1. Create Feature Branch / Criar Branch da Funcionalidade
- Run `npm run start-feature` or manually / Executar `npm run start-feature` ou manualmente:

```bash
git checkout main
git pull origin main
git checkout -b feature/[feature-name]
git push -u origin feature/[feature-name]
```

### 2. Database Changes (if needed) / Alterações no Banco de Dados (se necessário)
- Create migration file / Criar arquivo de migração: `supabase/migrations/YYYYMMDDHHMMSS_[description].sql`
- Use `IF NOT EXISTS` / `IF EXISTS` for safety / para segurança
- Include RLS policies in the migration / Incluir políticas RLS na migração
- **Reset local database / Resetar banco local**: Run `npm run db:reset`
  - **WARNING / AVISO**: This wipes your local database. NEVER run in production.
  - Isso apaga seu banco de dados local. NUNCA execute em produção.
- **Generate types / Gerar tipos**: Run `npm run types`

### 2b. Environment Variables (if needed) / Variáveis de Ambiente (se necessário)

**CRITICAL**: When adding new environment variables, you MUST update ALL of these:

| Location | Purpose | Example |
|----------|---------|---------|
| `.env.example` | Documentation template | `NEW_VAR=placeholder-value` |
| `.env.local` | Local development values | `NEW_VAR=actual-local-value` |
| GitHub Secrets | CI/CD pipeline access | Add via GitHub repo Settings > Secrets |
| CI/CD Workflows (test step) | E2E test env vars | Update `test` job in `pr-pipeline.yml` and `production-deploy.yml` |
| CI/CD Workflows (build step) | Build env vars | Update `build` and `deploy-*` jobs in workflows |
| Vercel Dashboard | Production env vars | Project Settings > Environment Variables |

**For `NEXT_PUBLIC_*` variables:**
- These are exposed to the browser, so they're safe to add to GitHub Secrets
- **MUST be added to BOTH test and build steps** in CI/CD workflows
- Pattern in workflows: `NEXT_PUBLIC_*: ${{ secrets.NEXT_PUBLIC_* }}`

**For server-side secrets (e.g., `SUPABASE_SERVICE_ROLE_KEY`):**
- Do NOT add to GitHub Secrets or CI/CD workflow env vars
- Configure directly in Vercel Dashboard (they'll be available at runtime)

After adding new env vars, remind yourself:
> "Did I add this to `.env.example`, `.env.local`, GitHub Secrets, CI/CD test step, CI/CD build step, and Vercel?"

### 3. Write Tests First (TDD) / Escrever Testes Primeiro (TDD)
- Create `tests/[feature-name].spec.ts` / Criar `tests/[nome-da-funcionalidade].spec.ts`
- Write tests that describe the expected behavior / Escrever testes que descrevem o comportamento esperado
- Tests should FAIL initially (Red phase) / Testes devem FALHAR inicialmente (fase Vermelha)

### 4. Implement the Feature / Implementar a Funcionalidade
- **Backend**: Create Server Actions in `src/app/actions/[feature-name].ts`
- **Backend**: Criar Server Actions em `src/app/actions/[nome-da-funcionalidade].ts`
  - Use the Result Pattern: `{ success, data, error }`
  - Usar o padrão Result: `{ success, data, error }`
  - Wrap external calls in try-catch / Envolver chamadas externas em try-catch
  - Use the logger, never `console.log` / Usar o logger, nunca `console.log`
- **Frontend**: Create components in `src/components/features/[feature-name]/`
- **Frontend**: Criar componentes em `src/components/features/[nome-da-funcionalidade]/`
  - Server Components by default / Server Components por padrão
  - Client Components only when interactivity is needed / Client Components apenas quando interatividade é necessária
  - Use existing UI components from `@/components/ui` / Usar componentes UI existentes de `@/components/ui`

### 5. Make Tests Pass (Green phase) / Fazer Testes Passarem (fase Verde)
- Run `npm run test` / Executar `npm run test`
- Fix code until all tests pass / Corrigir código até todos os testes passarem

### 6. Refactor Loop (Clean phase) / Loop de Refatoração (fase Limpa)
- Run `npm run fix:all` (lint + format + cleanup)
- Executar `npm run fix:all` (lint + formatação + limpeza)
- Check for code duplication / Verificar duplicação de código
- Simplify verbose or complex code / Simplificar código verboso ou complexo
- Remove unused imports and variables / Remover imports e variáveis não utilizados
- **Do NOT change test expectations during refactor**
- **NÃO altere as expectativas dos testes durante a refatoração**

### 7. Verify / Verificar
- Run `npm run test` again / Executar `npm run test` novamente
- Run `npm run build` to catch any build errors / Executar `npm run build` para capturar erros de build
- Test manually with `/run-server` to start the local dev server / Testar manualmente com `/run-server` para iniciar o servidor local

---

## Starting the Dev Server / Iniciando o Servidor Dev

If you need to start the development server to test your changes:

Use the `/run-server` command, which handles:
- Credential verification
- npm install
- Dev server startup

Or run manually:
```bash
npm install && npm run dev
```

---

## Commit Frequently / Commitar Frequentemente
Use conventional commits as you progress (ALWAYS in English):
Use commits convencionais conforme avança (SEMPRE em inglês):
- `feat: add user profile component`
- `fix: resolve validation error`
- `test: add profile update tests`

---

## Output / Resultado
- **EN:** A working, tested feature on a feature branch.
- **PT:** Uma funcionalidade funcionando e testada em uma branch de feature.

---

## Success Message / Mensagem de Sucesso
- **EN:** "Your feature is built and tests are passing! Use `/preview` to create a proposal for review."
- **PT:** "Sua funcionalidade está construída e os testes estão passando! Use `/preview` para criar uma proposta para revisão."

## Context
@.cursor/rules/100-git-workflow.mdc
@.cursor/rules/200-tech-stack.mdc
@.cursor/rules/300-coding-guidelines.mdc
@.cursor/rules/301-backend-guidelines.mdc
@.cursor/rules/302-frontend-guidelines.mdc
@.cursor/rules/500-security.mdc
@.cursor/rules/600-tests.mdc
@.cursor/rules/700-database.mdc
