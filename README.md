# 🎨 Vibe Coding Template

**Crie apps completos só conversando com a IA.** Esse template é feito pra desenvolvimento agentico com Antigravity IDE.

---

## 🚀 Como Começar (Super Simples)

### Opção 1: Modo Agentico (Recomendado) 🤖

1. **Baixa o Antigravity IDE**: Vai em [antigravity.google](https://antigravity.google) e baixa o IDE
2. **Abre o IDE** e faz login com sua conta Google
3. **Pede permissão pro Yan** no Slack pra acessar o repositório no GitHub
4. **Conversa com a IA**:

```
Me autentica no GitHub, baixa o repositório vibe-coding-template-repo 
e cria um App de [DESCREVE SEU APP AQUI] baseado nele.

Exemplo: "cria um App de lista de tarefas com autenticação, 
onde os usuários podem criar, editar e deletar tarefas"
```

**Pronto!** A IA vai:
- ✅ Te autenticar no GitHub
- ✅ Clonar o repositório
- ✅ Instalar as dependências
- ✅ Configurar as variáveis de ambiente
- ✅ Criar seu app
- ✅ Fazer o deploy

---

### Opção 2: Modo Manual (Se você preferir fazer sozinho)

<details>
<summary>Clica aqui pra ver as instruções manuais</summary>

#### 1️⃣ Configura o Projeto
```bash
npm run setup
```

A IA faz tudo automaticamente. Se precisar fazer manualmente, o script:
- Verifica Node, Git e GitHub CLI
- Faz login no GitHub
- Instala as dependências
- Configura as variáveis de ambiente

**No final**, copia o texto gerado e manda pro **Yan Mendes no Slack**.

---

#### 2️⃣ Configura as Variáveis de Ambiente

##### Na Vercel (Deploy em Produção)

Depois que o Yan te mandar as credenciais:

**Passo 1**: Acessa o projeto na Vercel
![Vercel Dashboard](docs/images/vercel-step1.png)

**Passo 2**: Adiciona as variáveis
![Adicionar Variáveis](docs/images/vercel-step2.png)

Adiciona:
- `NEXT_PUBLIC_SUPABASE_URL` = URL que o Yan mandou
- `NEXT_PUBLIC_SUPABASE_ANON_KEY` = Anon Key que o Yan mandou

Seleciona **Production**, **Preview** e **Development** pras duas.

##### No seu computador (.env.local)

Cria um arquivo `.env.local` na raiz do projeto:

![Exemplo .env.local](docs/images/env-local.png)

```bash
NEXT_PUBLIC_SUPABASE_URL=https://seu-projeto.supabase.co
NEXT_PUBLIC_SUPABASE_ANON_KEY=sua-chave-aqui
```

> **O que é .env.local?**
> É um arquivo que guarda informações secretas (tipo senhas e chaves de API) que não podem ser compartilhadas no GitHub. O Next.js lê automaticamente essas variáveis quando você roda `npm run dev`.

---

#### 3️⃣ Desenvolve com a IA

**No Antigravity IDE**, só fala:

```
Cria uma página de login com autenticação do Supabase
```

Ou usa os comandos manuais:
```bash
npm run start-feature    # Cria uma branch de projeto (ex: oms-v1-auth-claude-0.47)
# ... faz suas alterações ...
npm run submit-pr        # Abre o PR
```

</details>

---

## 🔀 Workflow Multi-App

Este repositório segue um **workflow multi-app**: a branch `main` contém a infraestrutura reutilizável, e cada branch de projeto é um app diferente construído em cima do main.

### Como Funciona

```
main (infraestrutura)
  │
  ├── oms-v1-auth-claude-0.47      ← App 1: Sistema OMS (auth feature)
  ├── crm-v2-dashboard-gpt4-0.48   ← App 2: CRM (dashboard feature)
  └── ecommerce-v1-checkout-claude-0.47 ← App 3: E-commerce (checkout feature)
```

### Convenção de Nomenclatura de Branch

**Formato:** `{project-name}-{version}-{feature}-{model}-{cursor-version}`

| Componente | Descrição | Exemplo |
|------------|-----------|---------|
| `project-name` | Nome do app | `oms`, `crm`, `ecommerce` |
| `version` | Versão do projeto | `v1`, `v2` |
| `feature` | Feature/milestone sendo construída | `auth`, `orders`, `dashboard` |
| `model` | Modelo de IA usado | `claude`, `gpt4` |
| `cursor-version` | Versão do Cursor | `0.47`, `0.48` |

**Exemplos:** `oms-v1-auth-claude-0.47`, `crm-v2-dashboard-gpt4-0.48`

### Criar um Novo App

O agente cria a branch automaticamente com os valores inferidos do contexto:

```bash
# O agente chama:
npm run start-feature -- --project=oms --feature=auth

# Valores auto-detectados:
# - model: claude (default)
# - version: v1 (default)
# - cursor-version: detectado automaticamente
```

**Auto-inferência:** Se houver apenas uma pasta em `src/app/mockups/`, o projeto é inferido automaticamente.

### O que Fica em Cada Lugar

| Branch `main` | Branches de Projeto |
|---------------|---------------------|
| Comandos do agente (`.cursor/`) | Código do app (`src/app/`) |
| Templates reutilizáveis | Migrations do banco |
| Componentes UI base | Testes E2E |
| Scripts de automação | Mockups de design |
| Configurações | Server Actions |

### Limpeza Após o App

Quando terminar um app, use `/clean-up` para:
- Descartar arquivos específicos do app
- Avaliar melhorias de infraestrutura para trazer de volta ao `main`

---

## 🤖 Desenvolvimento Agentico

### Como Funciona

1. **Você pede** pra IA criar algo
2. **A IA cria** o código automaticamente
3. **A IA testa** e verifica se tá funcionando
4. **A IA faz o deploy** quando tiver pronto

### Exemplos de Prompts

```
"Adiciona uma página de perfil onde o usuário pode editar o nome e a foto dele"

"Cria uma API pra listar todos os posts do blog, ordenados por data"

"Adiciona autenticação com Google OAuth"

"Cria um dashboard com gráficos de vendas usando Chart.js"
```

### A IA Faz Automaticamente

- ✅ Cria branches de preview no Supabase
- ✅ Roda as migrations no banco de dados
- ✅ Executa os testes
- ✅ Faz o deploy na Vercel
- ✅ Limpa os recursos quando não precisa mais

---

## 📁 Estrutura do Projeto

```
.
├── src/
│   ├── app/                    # Páginas e rotas do Next.js
│   │   ├── api/               # 👈 APIs do backend ficam aqui
│   │   │   └── exemplo/
│   │   │       └── route.ts   # Exemplo: /api/exemplo
│   │   ├── page.tsx           # Página inicial
│   │   └── layout.tsx         # Layout global
│   ├── lib/                    # Utilitários
│   │   ├── supabase/          # Cliente Supabase
│   │   ├── logger.ts          # Logger (Pino)
│   │   └── analytics.ts       # Analytics (Mixpanel)
│   └── middleware.ts           # Autenticação Supabase
├── scripts/                    # Scripts de automação
└── tests/                      # Testes E2E (Playwright)
```

### 🔌 Como Criar APIs

Cria arquivos em `src/app/api/[nome]/route.ts`:

```typescript
// src/app/api/hello/route.ts
export async function GET() {
  return Response.json({ message: 'Hello World' })
}
```

Acessa em: `http://localhost:3000/api/hello`

**Ou pede pra IA**:
```
"Cria uma API em /api/users que retorna todos os usuários do banco"
```

---

## 🛠️ Comandos (Se precisar usar manualmente)

### Desenvolvimento
```bash
npm run dev          # Servidor de desenvolvimento
npm run build        # Build pra produção
npm run lint         # Linter
```

### Workflow Agentico
```bash
npm run setup           # Setup inicial (roda uma vez)
npm run start-feature   # Cria uma branch de projeto (ex: oms-v1-auth-claude-0.47)
npm run submit-pr       # Cria um Pull Request
```

---

## 🔒 Guardrails Automáticos

Você **não pode** (e nem precisa se preocupar):
- ❌ Fazer push direto na `main` (tá bloqueado)
- ❌ Mergear sem aprovação
- ❌ Pular os testes

A IA cuida de tudo isso automaticamente! 🎉

---

## 🏗️ Stack

- **Framework**: Next.js 16 (React 19)
- **Estilo**: Tailwind CSS 4
- **Banco**: Supabase (PostgreSQL)
- **Deploy**: Vercel
- **Testes**: Playwright
- **CI/CD**: GitHub Actions

---

## ❓ Problemas Comuns

### "Supabase client error"
**Solução**: Verifica se você configurou as variáveis de ambiente (`.env.local` ou Vercel)

### "Não consigo fazer push"
**Solução**: Você tá na `main`? Usa `npm run start-feature` para criar uma branch de projeto (ex: `oms-v1-auth-claude-0.47`)

### "Como reverter uma migration?"
**Solução**: Nunca deleta migrations. Cria uma nova que reverte. Ou pede pra IA:
```
"Reverte a última migration que criou a tabela users"
```

---

## 🎯 Fluxo Ideal

1. **Abre o Antigravity IDE**
2. **Descreve o que você quer**:
   ```
   "Cria um sistema de comentários onde os usuários podem 
   comentar nos posts e responder outros comentários"
   ```
3. **Revisa o código** que a IA criou
4. **Aprova o PR** quando tiver satisfeito
5. **Deploy automático** na Vercel! 🚀

---

## 📞 Suporte

**Dúvidas?** Fala com o **Yan Mendes** no Slack!

---

## 🎓 Dicas pra Prompts Melhores

✅ **Bom**: "Cria uma página de login com email e senha, usando Supabase Auth"

❌ **Ruim**: "faz login"

✅ **Bom**: "Adiciona uma API em /api/posts que retorna todos os posts do banco, ordenados por data de criação"

❌ **Ruim**: "cria api de posts"

**Quanto mais específico, melhor o resultado!**

---

<details>
<summary>🔧 Pra Administradores</summary>

### Secrets do GitHub
```
SUPABASE_ACCESS_TOKEN
SUPABASE_PROJECT_ID
CLAUDE_API_KEY
```

### Branch Protection
```bash
npx tsx scripts/admin/protect-branch.ts
```

</details>
