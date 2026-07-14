# Ship Feature / Publicar Funcionalidade

## Language / Idioma
Detect the user's language from their messages. Respond in **English** or **Portuguese (pt-BR)** accordingly.

**IMPORTANT**: All code and git artifacts (commits, PRs, branches) must ALWAYS be in English, regardless of the conversation language.

---

## Overview / Visão Geral
**EN:** Merge your approved proposal and publish the feature to production.

**PT:** Faça o merge da sua proposta aprovada e publique a funcionalidade em produção.

---

## Prerequisites / Pré-requisitos
- Your Pull Request has been reviewed and approved / Seu Pull Request foi revisado e aprovado
- All CI checks are passing (tests, lint, build) / Todas as verificações de CI estão passando (testes, lint, build)
- Preview deployment has been tested / O deploy de preview foi testado

---

## Steps / Etapas

### 1. Verify PR Status / Verificar Status do PR
Check that your PR is ready to merge / Verifique se seu PR está pronto para merge:

```bash
gh pr status
```

Ensure / Garanta:
- All checks are green / Todas as verificações estão verdes
- At least one approval (if required) / Pelo menos uma aprovação (se necessário)
- No merge conflicts / Sem conflitos de merge

### 2. Merge the Proposal / Fazer Merge da Proposta

```bash
gh pr merge --squash --delete-branch
```

This will / Isso vai:
- Squash all your commits into one clean commit / Comprimir todos os seus commits em um commit limpo
- Merge into the main branch / Fazer merge na branch main
- Delete the feature branch (keeps things tidy) / Deletar a branch de feature (mantém as coisas organizadas)

### 3. Sync Your Local Project / Sincronizar Seu Projeto Local

```bash
git checkout main
git pull origin main
```

### 4. Verify Production Deployment / Verificar Deploy em Produção
- Vercel will automatically deploy to production / Vercel fará deploy automaticamente em produção
- Database migrations will run automatically (if configured) / Migrações de banco de dados rodarão automaticamente (se configurado)
- Check the production URL to confirm everything works / Verifique a URL de produção para confirmar que tudo funciona

---

## What Happens Automatically / O Que Acontece Automaticamente
- **Vercel**: Deploys the new code to production / Faz deploy do novo código em produção
- **Supabase**: Runs any pending migrations / Executa migrações pendentes
- **Preview Cleanup / Limpeza de Preview**: The preview branch and deployment are destroyed / A branch de preview e o deploy são destruídos

---

## Rollback (If Something Goes Wrong) / Rollback (Se Algo Der Errado)
If you need to undo the deployment / Se precisar desfazer o deploy:

1. Find the previous deployment in Vercel Dashboard / Encontre o deploy anterior no Dashboard da Vercel
2. Click "Promote to Production" on the last working deployment / Clique em "Promote to Production" no último deploy funcionando
3. Create a new PR to fix the issue / Crie um novo PR para corrigir o problema

---

## Output / Resultado
- Feature is live in production / Funcionalidade está no ar em produção
- Feature branch is deleted / Branch de feature foi deletada
- You're back on main, ready for the next feature / Você está de volta na main, pronto para a próxima funcionalidade

---

## Success Message / Mensagem de Sucesso
- **EN:** "Congratulations! Your feature is now live! Use `/design` to start your next feature."
- **PT:** "Parabéns! Sua funcionalidade está no ar! Use `/design` para começar sua próxima funcionalidade."

## Context
@.cursor/rules/100-git-workflow.mdc
