# Preview Feature / Visualizar Funcionalidade

## Language / Idioma
Detect the user's language from their messages. Respond in **Portuguese (pt-BR)** by default, or **English** if explicitly requested.

**IMPORTANT**: Commits, PR titles, PR descriptions, branch names, and all code must ALWAYS be in English, regardless of the conversation language.

---

## Overview / Visão Geral
**EN:** Prepare your work for review by running a comprehensive quality check loop, fixing issues, committing changes, and creating a proposal (Pull Request).

**PT:** Prepare seu trabalho para revisão executando um ciclo completo de verificação de qualidade, corrigindo problemas, salvando mudanças e criando uma proposta (Pull Request).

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

The unified CI pipeline (`pr-pipeline.yml`) will automatically:

1. **Lint & Type Check** - Verifica estilo e tipos
2. **Security Review** - Claude AI analisa vulnerabilidades
3. **E2E Tests** - Playwright testa a aplicação
4. **Build** - Compila o Next.js
5. **Deploy Preview** - Deploys to Vercel preview environment

> **Note**: Supabase preview branches and migrations are handled automatically by the Supabase GitHub integration.

---

## Output / Resultado
- A Pull Request on GitHub / Um Pull Request no GitHub
- A preview deployment on Vercel / Um deploy de preview na Vercel
- A preview database branch on Supabase (via GitHub integration) / Uma branch de banco de dados de preview no Supabase (via integração GitHub)

---

## Agent Output (REQUIRED) / Saída do Agente (OBRIGATÓRIO)

**CRITICAL**: After completing all steps, the agent MUST display the following information to the user:

### Display PR Information / Mostrar Informações do PR

Run and capture the output:
```bash
gh pr view --json url,number,title --jq '"PR #\(.number): \(.title)\nURL: \(.url)"'
```

### Final Output Template / Modelo de Saída Final

The agent MUST output this formatted message (adapt language based on user preference):

---

**🎉 EN:**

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
> ⏳ **Note:** The preview URL appears after the CI pipeline finishes building. If you don't see it yet, wait a few minutes and refresh the page.
>
> ### What's Next?
> - Share the PR link with your team for feedback
> - Check the "Checks" tab for test results and security review
> - When approved, use `/ship` to publish to production

---

**🎉 PT:**

> ## ✅ Sua Proposta Está Pronta para Revisão!
>
> **Pull Request:** #[PR_NUMBER] - [PR_TITLE]
> **Link:** [PR_URL]
>
> ### 🔗 Como Encontrar o Link de Preview
>
> 1. Abra o link do Pull Request acima
> 2. Role para baixo até a **seção de Comentários**
> 3. Procure por um comentário do **vercel[bot]** (geralmente aparece em 2-5 minutos)
> 4. O comentário terá um link de **"Preview"** - clique nele para ver suas mudanças ao vivo!
>
> ⏳ **Nota:** O link de preview aparece depois que o pipeline de CI terminar de construir. Se você ainda não vê, espere alguns minutos e atualize a página.
>
> ### Próximos Passos
> - Compartilhe o link do PR com sua equipe para feedback
> - Verifique a aba "Checks" para ver os resultados dos testes e a revisão de segurança
> - Quando aprovado, use `/ship` para publicar em produção

---

## Required GitHub Secrets / Segredos do GitHub Necessários

For the CI pipeline to work, these secrets must be configured in GitHub:

### CI/CD Infrastructure Secrets

| Secret | Description | How to Get |
|--------|-------------|------------|
| `VIBE_CODING_VERCEL_TOKEN` | Vercel API token | Vercel Dashboard > Account Settings > Tokens |
| `VIBE_CODING_VERCEL_ORG_ID` | Vercel organization ID | Vercel Dashboard > Settings > General |
| `VERCEL_PROJECT_ID` | Vercel project ID | Vercel Dashboard > Project > Settings > General |
| `CLAUDE_CODE_SECURITY_REVIEW_API_KEY` | Claude API key | console.anthropic.com |

### App Config Secrets (from `.env.example`)

**IMPORTANT**: All `NEXT_PUBLIC_*` variables from `.env.example` must also be added as GitHub Secrets.

| Secret | Description | How to Get |
|--------|-------------|------------|
| `NEXT_PUBLIC_SITE_URL` | Production site URL | Your production domain (e.g., `https://myapp.vercel.app`) |
| `NEXT_PUBLIC_SUPABASE_URL` | Public Supabase URL | Supabase Dashboard > Project Settings > API |
| `NEXT_PUBLIC_SUPABASE_ANON_KEY` | Public anon key | Supabase Dashboard > Project Settings > API |

> **Note**: `SUPABASE_SERVICE_ROLE_KEY` should be configured directly in Vercel's environment variables (not in GitHub Secrets) as it's only needed server-side.

---

## Environment Variables Checklist / Checklist de Variáveis de Ambiente

**CRITICAL DIRECTIVE**: When adding new `NEXT_PUBLIC_*` environment variables:

1. **Add to `.env.example`** - Document the variable with a placeholder value
2. **Add to `.env.local`** - Set your actual local development value
3. **Add to GitHub Secrets** - For CI/CD pipeline access
4. **Update CI/CD test steps** - Add to `test` job env vars in `pr-pipeline.yml` and `production-deploy.yml`
5. **Update CI/CD build steps** - Add to `build` and `deploy-*` job env vars in workflows
6. **Configure in Vercel** - Add to Vercel project environment variables

**Pattern in workflows:**
```yaml
env:
  # App Config (from .env.example)
  NEXT_PUBLIC_SITE_URL: ${{ secrets.NEXT_PUBLIC_SITE_URL }}
  NEXT_PUBLIC_SUPABASE_URL: ${{ secrets.NEXT_PUBLIC_SUPABASE_URL }}
  NEXT_PUBLIC_SUPABASE_ANON_KEY: ${{ secrets.NEXT_PUBLIC_SUPABASE_ANON_KEY }}
  # Add new NEXT_PUBLIC_* vars here
```

This ensures consistency across local development, CI/CD tests, CI/CD builds, and production environments.

---

## Success Message / Mensagem de Sucesso

**IMPORTANT**: Use the detailed "Agent Output" template above instead of a brief message. The agent MUST:

1. Fetch and display the actual PR number, title, and URL
2. Provide step-by-step instructions for finding the preview URL
3. Explain what to expect (vercel[bot] comment, timing)
4. Guide next steps

This ensures non-technical users understand exactly how to view and share their work.

---

## Context
@.cursor/rules/100-git-workflow.mdc
@.cursor/rules/000-persona.mdc
@.cursor/rules/500-security.mdc
@.cursor/rules/300-coding-guidelines.mdc
