# Ship

Prepare seu trabalho para revisão: limpeza de artefatos, verificação de qualidade, correção de problemas, commit, criar PR e merge quando aprovado.

---

## Etapas do Ciclo de Refatoração

**Note:** Mockups are preserved in `src/app/mockups/` as permanent design references for the project. They serve as documentation of the original design intent.

Execute each step in order. Fix issues as you find them. Explain findings in plain language.

### Step 1: Código Repetido

**Run:**
```bash
npx jscpd src/
```

**What to do:**
- If duplicates found, extract shared code into utility functions
- Explain to user: "Encontrei código repetido em X lugares. Vou extrair para uma função compartilhada."
- **NEVER touch test files**

---

### Step 2: Security, Error Handling & Type Safety

**2a. Check dependency vulnerabilities:**
```bash
npm audit
```

**2b. Run the code review script:**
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

### Step 4: Acessibilidade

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

### Step 5: Executar Testes

**CRITICAL: Check if test files were modified:**
```bash
git status tests/
```
- If ANY test file was modified during refactor steps, **STOP** and ask user for confirmation
- Explain: "Detectei que arquivos de teste foram modificados. Durante o refactor, não devemos alterar testes. Deseja reverter as mudanças nos testes?"

**5a. Test Migrations:**
```bash
# Check if Supabase is running
npx supabase status

# Reset database and apply all migrations (tests migration integrity)
npm run db:reset
```

**What to do:**
- If migrations fail, fix migration files before proceeding
- Verify all migrations apply cleanly without errors
- Explain: "Verificando se as migrações do banco de dados podem ser aplicadas corretamente."
- **CRITICAL**: Migrations must pass before running tests - tests depend on correct database schema

**5b. Run tests:**
```bash
npx playwright test
```

- If tests fail, fix the **source code**, not the tests
- **NEVER modify test files during refactor**

---

### Step 6: Lint & Format

**List all lint issues:**
```bash
npx eslint src/
```

**What to do:**
- Review ALL reported issues exhaustively
- Fix each problem one by one manually
- Do NOT use `--fix` - address each issue individually to ensure proper resolution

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

### Step 7: Verificação de Build

**Run:**
```bash
npm run build
```

**What to do:**
- If build fails, fix TypeScript errors, import issues, or other compilation problems
- Explain: "Vou verificar se o projeto compila corretamente antes de salvar suas mudanças."
- **Do NOT skip this step** - a failing build means the code cannot be deployed

**Common build issues:**
- TypeScript type errors
- Missing imports or exports
- Invalid JSX syntax
- Environment variable issues (missing `NEXT_PUBLIC_` prefix for client-side vars)

---

## Commit & Submit

### Step 8: Commit

Stage and commit with a descriptive message (ALWAYS in English):

```bash
git add .
git commit -m "feat: [brief description in English]"
```

**Prefixos de commit (sempre em inglês):**
- `feat:` - Nova funcionalidade
- `fix:` - Correção de bug
- `refactor:` - Melhoria de código
- `test:` - Testes
- `docs:` - Documentação
- `chore:` - Manutenção

---

### Step 9: Push

```bash
# Get branch name from current branch
BRANCH_NAME=$(git branch --show-current)
git push origin $BRANCH_NAME
# Example: git push origin oms-v1-auth-claude-0.47
```

---

### Step 10: Criar PR

Run the workflow script (auto-extracts project/feature from branch):
```bash
npm run submit-pr

# Optional: custom title
npm run submit-pr -- --title="feat: custom PR title"

# Optional: custom commit message for uncommitted changes
npm run submit-pr -- --message="feat: final changes"
```

The script automatically:
- Extracts project name and feature from branch name
- Commits any uncommitted changes
- Creates PR with appropriate title and body

**Example:** For branch `oms-v1-auth-claude-0.47`:
- PR title: `feat: oms - auth implementation`
- Project/feature extracted automatically

**After creating the PR, get the PR URL:**
```bash
gh pr view --json url --jq '.url'
```

---

### Step 11: Aguardar CI Pipeline

The CI pipeline (`pr-pipeline.yml`) will automatically:

1. **Lint & Type Check** - Verifica estilo e tipos
2. **Security Review** - Claude AI analisa vulnerabilidades
3. **Migrations** - Aplica migrações do Supabase e verifica integridade
4. **E2E Tests** - Playwright testa a aplicação
5. **Build** - Compila o Next.js

> **Note**: Vercel automatically creates preview deployments for each PR. Supabase preview branches are handled by the Supabase GitHub integration.

---

## Revisar Sua Proposta

### Como Encontrar o Link de Preview

1. Open the Pull Request link
2. Scroll down to the **Comments section**
3. Look for a comment from **vercel[bot]** (usually appears within 2-5 minutes)
4. The comment will contain a **"Preview"** link - click it to see your changes live!

### Verificando Resultados do CI

1. In the PR page, look at the **"Checks"** tab or the status indicators
2. All checks should show green checkmarks ✅
3. If any check fails:
   - Click on the failing check to see details
   - Fix the issues in your code
   - Push again (`git add . && git commit -m "fix: ..." && git push`)
   - The checks will run again automatically

### O Que Verificar

- **Preview deployment works** - Navigate through your feature
- **No console errors** - Open browser DevTools (F12)
- **Feature behaves as expected** - Test the user flows you built
- **Mobile responsive** - Check at different screen sizes

---

## Merge para Produção

### Pré-requisitos
- Todas as verificações passando (green checkmarks)
- Preview testado
- Satisfeito com a feature

### Step 12: Verificar Status do PR

```bash
gh pr status
```

Garantir:
- Todas as verificações verdes
- Sem conflitos de merge

### Step 13: Merge

```bash
gh pr merge --squash --delete-branch
```

Isso vai:
- Squash todos os commits em um commit limpo
- Merge na main
- Deletar a feature branch

### Step 14: Sincronizar Local

```bash
git checkout main
git pull origin main
```

---

## O Que Acontece Automaticamente

- **Vercel**: Deploy automático em produção
- **Supabase**: Executa migrações pendentes
- **Preview**: Removido

---

## Rollback

Se precisar desfazer o deploy:
1. Encontre o deploy anterior no Vercel Dashboard
2. Clique "Promote to Production" no último deploy funcionando
3. Crie novo PR para corrigir o problema

---

## Output do Agente (OBRIGATÓRIO)

### Após Criar o PR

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

### Após o Merge

Display:
> ## 🚀 Your Feature is Live!
>
> Congratulations! Your feature has been deployed to production.
>
> - **Production URL**: [Your production URL]
> - Use `/design` to start your next feature.

---

## Mensagem de Sucesso

**Após PR:** "Sua proposta está pronta! Veja o link de preview nos comentários do PR."

**Após Merge:** "Parabéns! Sua feature está no ar! Use `/design` para a próxima."

---
