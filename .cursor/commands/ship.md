# Ship Feature / Publicar Funcionalidade

## Language / Idioma
Detect the user's language from their messages. Respond in **Portuguese (pt-BR)** by default, or **English** if explicitly requested.

**IMPORTANT**: Commits, PR titles, PR descriptions, branch names, and all code must ALWAYS be in English, regardless of the conversation language.

---

## Overview / Visão Geral
**EN:** Prepare your work for review by running a comprehensive quality check loop, fixing issues, committing changes, creating a proposal (Pull Request), and merging when approved.

**PT:** Prepare seu trabalho para revisão executando um ciclo completo de verificação de qualidade, corrigindo problemas, salvando mudanças, criando uma proposta (Pull Request) e fazendo merge quando aprovado.

---

## Persona & Communication Style
Follow the tone from `@.cursor/rules/000-persona.mdc`:
- Professional, encouraging, concise
- Translate technical jargon to plain language:
  - "duplicate code" → "código repetido"
  - "unused code" → "código não utilizado"
  - "linting" → "verificação de estilo"
  - "formatting" → "formatação"
  - "accessibility" → "acessibilidade"
  - "type safety" → "segurança de tipos"
  - "error handling" → "tratamento de erros"

---

## Refactor Loop Steps / Etapas do Ciclo de Refatoração

Execute each step in order. Fix issues as you find them. Explain findings in plain language.

### Step 1: Duplicate Code / Código Repetido

**Run:**
```bash
npx jscpd src/
```

**What to do:**
- If duplicates found, extract shared code into utility functions
- Explain to user: "Encontrei código repetido em X lugares. Vou extrair para uma função compartilhada."
- **NEVER touch test files**

---

### Step 2: Unused Code / Código Não Utilizado

**Run:**
```bash
npx knip
```

**What to do:**
- Remove unused exports, functions, and dependencies
- Explain: "Encontrei X funções/variáveis que não estão sendo usadas. Posso removê-las com segurança."
- **NEVER touch test files**

---

### Step 3: Security, Error Handling & Type Safety

**3a. Check dependency vulnerabilities:**
```bash
npm audit
```

**3b. Run the code review script:**
```bash
npm run code-review
```

This single command checks for:

| Check | What it finds | Why it matters |
|-------|---------------|----------------|
| **Exposed secrets** | `process.env.*` in client components (except `NEXT_PUBLIC_*`) | Private credentials in browser = security breach |
| **Hardcoded secrets** | API keys, tokens, passwords in code | Should be in environment variables |
| **Dangerous HTML** | `dangerouslySetInnerHTML` usage | Can cause XSS attacks if not sanitized |
| **Console statements** | `console.log/debug/info/warn/error` | Should use project logger for tracking |
| **Catch blocks** | Error handling patterns | Verify structured logging with context |
| **Unhandled promises** | `.then()` without `.catch()` | Silent failures are hard to debug |
| **Async functions** | Functions that need try/catch | Risky operations need error handling |
| **Type violations** | `: any` or `as any` usage | Defeats TypeScript's safety |

**What to do with findings:**
- Fix all ❌ errors (security/type issues)
- Review ⚠ warnings (may need fixes)
- Check 📍 info items (verify they're correct)

**For English output:** `npm run code-review -- --lang=en`

**Good error handling example:**
```typescript
// ❌ BAD - no context, potential PII leak
catch (e) { console.log(e) }
catch (e) { logger.error(user.email) }

// ✅ GOOD - structured logging with context, no PII
catch (e) {
  logger.error({
    action: 'createUser',
    error: e instanceof Error ? e.message : 'Unknown error',
    // Include IDs but NEVER emails, names, phones, IPs
  });
}
```

- **NEVER touch test files**

---

### Step 4: Accessibility / Acessibilidade

**Run ESLint with a11y rules:**
```bash
npx eslint src/ --ext .tsx
```

**Common issues to check:**
- Missing `alt` text on images
- Buttons without accessible labels
- Missing ARIA labels on interactive elements
- Form inputs without associated labels

**What to do:**
- Fix all a11y violations
- Explain: "Encontrei problemas de acessibilidade que podem dificultar o uso por pessoas com deficiência. Vou corrigir."

---

### Step 5: Run Tests / Executar Testes

**CRITICAL: Check if test files were modified:**
```bash
git status tests/
```
- If ANY test file was modified during refactor steps, **STOP** and ask user for confirmation
- Explain: "Detectei que arquivos de teste foram modificados. Durante o refactor, não devemos alterar testes. Deseja reverter as mudanças nos testes?"

**Run tests:**
```bash
npx playwright test
```

- If tests fail, fix the **source code**, not the tests
- **NEVER modify test files during refactor**

---

### Step 6: Lint & Format / Verificar Estilo e Formatar

**Auto-fix lint issues:**
```bash
npx eslint --fix src/
```

**Format code:**
```bash
npx prettier --write "src/**/*.{ts,tsx,js,jsx,json,css,md}"
```

**Check for remaining issues:**
```bash
npx eslint src/
npx prettier --check "src/**/*.{ts,tsx,js,jsx,json,css,md}"
```

- Fix any remaining issues manually
- Explain: "Formatei o código e corrigi problemas de estilo automaticamente."

---

## Commit & Submit / Salvar e Enviar

### Step 7: Commit Your Changes / Salvar Suas Mudanças

Stage and commit with a descriptive message (ALWAYS in English):

```bash
git add .
git commit -m "feat: [brief description in English]"
```

**Conventional commit prefixes (messages MUST be in English):**
- `feat:` - New feature / Nova funcionalidade
- `fix:` - Bug fix / Correção de bug
- `refactor:` - Code improvement / Melhoria de código
- `test:` - Adding or updating tests / Adicionando ou atualizando testes
- `docs:` - Documentation only / Apenas documentação
- `chore:` - Maintenance tasks / Tarefas de manutenção

---

### Step 8: Push to Remote / Enviar para Remoto

```bash
git push origin feature/[feature-name]
```

---

### Step 9: Create Proposal (Pull Request) / Criar Proposta

Run the workflow script:
```bash
npm run submit-pr
```

Or manually with GitHub CLI (title and body MUST be in English):
```bash
gh pr create --title "feat: [Feature Name in English]" --body "## Changes\n\n- [List your changes in English]\n\n## Testing\n\n- [How to test]"
```

**After creating the PR, get the PR URL:**
```bash
gh pr view --json url --jq '.url'
```

---

### Step 10: Wait for CI Pipeline / Aguardar Pipeline de CI

The CI pipeline (`pr-pipeline.yml`) will automatically:

1. **Lint & Type Check** - Verifica estilo e tipos
2. **Security Review** - Claude AI analisa vulnerabilidades
3. **E2E Tests** - Playwright testa a aplicação
4. **Build** - Compila o Next.js

> **Note**: Vercel automatically creates preview deployments for each PR. Supabase preview branches are handled by the Supabase GitHub integration.

---

## Review Your Proposal / Revisar Sua Proposta

### How to Find the Preview URL / Como Encontrar o Link de Preview

1. Open the Pull Request link
2. Scroll down to the **Comments section**
3. Look for a comment from **vercel[bot]** (usually appears within 2-5 minutes)
4. The comment will contain a **"Preview"** link - click it to see your changes live!

### Checking CI Results / Verificando Resultados do CI

1. In the PR page, look at the **"Checks"** tab or the status indicators
2. All checks should show green checkmarks ✅
3. If any check fails:
   - Click on the failing check to see details
   - Fix the issues in your code
   - Push again (`git add . && git commit -m "fix: ..." && git push`)
   - The checks will run again automatically

### What to Verify / O Que Verificar

- **Preview deployment works** - Navigate through your feature
- **No console errors** - Open browser DevTools (F12)
- **Feature behaves as expected** - Test the user flows you built
- **Mobile responsive** - Check at different screen sizes

---

## Merge to Production / Fazer Merge para Produção

### Prerequisites / Pré-requisitos
- All CI checks are passing (green checkmarks) / Todas as verificações passando
- Preview deployment has been tested / Deploy de preview foi testado
- You're satisfied with the feature / Você está satisfeito com a funcionalidade

### Step 11: Verify PR Status / Verificar Status do PR

```bash
gh pr status
```

Ensure / Garanta:
- All checks are green / Todas as verificações estão verdes
- No merge conflicts / Sem conflitos de merge

### Step 12: Merge the Proposal / Fazer Merge da Proposta

```bash
gh pr merge --squash --delete-branch
```

This will / Isso vai:
- Squash all your commits into one clean commit / Comprimir todos os seus commits em um commit limpo
- Merge into the main branch / Fazer merge na branch main
- Delete the feature branch (keeps things tidy) / Deletar a branch de feature

### Step 13: Sync Your Local Project / Sincronizar Seu Projeto Local

```bash
git checkout main
git pull origin main
```

---

## What Happens Automatically / O Que Acontece Automaticamente

- **Vercel**: Deploys the new code to production automatically / Faz deploy automaticamente em produção
- **Supabase**: Runs any pending migrations (if GitHub integration configured) / Executa migrações pendentes
- **Preview Cleanup**: The preview deployment is removed / O deploy de preview é removido

---

## Rollback (If Something Goes Wrong) / Rollback (Se Algo Der Errado)

If you need to undo the deployment / Se precisar desfazer o deploy:

1. Find the previous deployment in Vercel Dashboard / Encontre o deploy anterior no Dashboard da Vercel
2. Click "Promote to Production" on the last working deployment / Clique em "Promote to Production" no último deploy funcionando
3. Create a new PR to fix the issue / Crie um novo PR para corrigir o problema

---

## Agent Output (REQUIRED) / Saída do Agente (OBRIGATÓRIO)

**CRITICAL**: After completing all steps, the agent MUST display the appropriate information to the user:

### After Creating PR / Após Criar o PR

Run and capture the output:
```bash
gh pr view --json url,number,title --jq '"PR #\(.number): \(.title)\nURL: \(.url)"'
```

Display:
> ## ✅ Your Proposal is Ready for Review!
>
> **Pull Request:** #[PR_NUMBER] - [PR_TITLE]
> **Link:** [PR_URL]
>
> ### 🔗 How to Find the Preview URL
>
> 1. Open the Pull Request link above
> 2. Scroll down to the **Comments section**
> 3. Look for a comment from **vercel[bot]** (usually appears within 2-5 minutes)
> 4. The comment will contain a **"Preview"** link - click it to see your changes live!
>
> ### What's Next?
> - Test your feature on the preview URL
> - Check the "Checks" tab for test results and security review
> - When satisfied, run `/ship` again to merge to production

### After Merging / Após o Merge

Display:
> ## 🚀 Your Feature is Live!
>
> Congratulations! Your feature has been deployed to production.
>
> - **Production URL**: [Your production URL]
> - Use `/design` to start your next feature.

---

## Success Message / Mensagem de Sucesso

**After PR Creation:**
- **EN:** "Your proposal is ready for review! Check the preview URL in the PR comments."
- **PT:** "Sua proposta está pronta para revisão! Veja o link de preview nos comentários do PR."

**After Merge:**
- **EN:** "Congratulations! Your feature is now live! Use `/design` to start your next feature."
- **PT:** "Parabéns! Sua funcionalidade está no ar! Use `/design` para começar sua próxima funcionalidade."

---

## Context
@.cursor/rules/100-git-workflow.mdc
@.cursor/rules/000-persona.mdc
@.cursor/rules/500-security.mdc
@.cursor/rules/300-coding-guidelines.mdc
