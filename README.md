# 🎨 Vibe Coding Template

**Crie apps completos só conversando com a IA.** Esse template é feito pra desenvolvimento agentico com Cursor.

## 🎯 Objetivo do Projeto

Este repositório é um **testbed para melhorar o processo de desenvolvimento em si**. O objetivo final é aumentar a precisão, profundidade e autonomia dos agentes de IA, com a meta ambiciosa de **codificar um sprint inteiro durante a noite, com humanos apenas como revisores**.

---

## 🚀 Como Começar (Super Simples)

### Opção 1: Modo Agentico (Recomendado) 🤖

1. **Baixa o Cursor**: Vai em [cursor.sh](https://cursor.sh) e baixa o editor
2. **Abre o Cursor** e faz login com sua conta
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

**No Cursor**, só fala:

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

## 🔄 O Loop Design / Build / Ship

Este repositório segue um ciclo iterativo de três fases para desenvolvimento agentico:

### `/design` - Design Iterativo

Cria mockups visuais usando o design system através de um processo iterativo com autocrítica:

1. **Coleta de Contexto**: Lê princípios de design, referências visuais e componentes existentes
2. **Implementação Inicial**: Cria mockup em `src/app/mockups/[feature-name]/`
3. **Loop de Feedback (3 iterações)**:
   - **Iteração 1**: Compliance com design system (tokens, componentes, espaçamento)
   - **Iteração 2**: Consistência de marca e benchmarks da indústria
   - **Iteração 3**: Polimento e responsividade (mobile, tablet, desktop)
4. **Pontuação**: Avalia 5 critérios (1-10) - target: média >= 8/10

**Output**: Mockup funcional em `/mockups/[feature-name]` pronto para implementação.

### `/build` - Construção Orientada a Plano

Transforma o mockup em código de produção através de três comandos:

#### `/plan` - Planejamento
- Assume papel de EM para identificar milestones/epics
- Três personas analisam o mockup (PM, Designer, EM)
- Gera backlog com feature story, acceptance criteria e tasks ordenadas
- Se escopo grande: divide em milestones com dependências mapeadas
- **Gate 1**: Aprovação do usuário antes de prosseguir

#### `/build` - Execução
- Cria branch de feature (`{project}-{version}-{feature}-{model}-{cursor}`)
- Gera testes E2E a partir dos acceptance criteria
- Implementa cada task seguindo guidelines
- Commits após cada task concluída
- **Para milestones**: Loop plan → build → test por milestone

#### `/test` - Validação
- Executa testes E2E primeiro (devem passar)
- Navega pela feature como usuário para validação visual
- Verifica cada acceptance criterion
- Pontua e reporta resultados
- **Gate 2**: Teste do usuário antes de fazer ship

**Output**: Código funcionando na branch, testes passando, validado.

### `/ship` - Preparação para Revisão

Prepara o trabalho para revisão e deploy:

1. **Refatoração**: Remove código duplicado, corrige segurança, acessibilidade
2. **Qualidade**: Executa testes, lint, format, build
3. **Commit**: Salva mudanças com mensagem descritiva
4. **PR**: Cria Pull Request automaticamente
5. **CI/CD**: Pipeline executa lint, type-check, testes E2E, build
6. **Merge**: Quando aprovado, merge automático → deploy na Vercel

**Output**: PR criado, preview disponível, pronto para revisão.

---

## 🤖 Desenvolvimento Agentico

### Como Funciona

1. **Você pede** pra IA criar algo usando `/design`
2. **A IA cria** o mockup iterativamente até ficar perfeito
3. **Você aprova** e a IA usa `/build` para implementar
4. **A IA valida** e você testa
5. **Você usa `/ship`** e a IA prepara tudo para revisão
6. **Deploy automático** quando aprovado! 🚀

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
├── .cursor/                    # 🤖 Comandos e regras do agente
│   ├── commands/              # Comandos: /design, /build, /ship, etc.
│   ├── rules/                 # Regras de desenvolvimento (coding, security, etc.)
│   └── design/               # Referências de design e princípios
├── src/
│   ├── app/                    # Páginas e rotas do Next.js
│   │   ├── (protected)/       # Rotas protegidas (requerem auth)
│   │   ├── (routes)/          # Rotas públicas
│   │   ├── mockups/           # 👈 Mockups do /design ficam aqui
│   │   │   └── [feature]/    # Ex: mockups/oms/clients/page.tsx
│   │   ├── api/               # APIs do backend (route.ts)
│   │   ├── page.tsx           # Página inicial
│   │   └── layout.tsx         # Layout global
│   ├── components/
│   │   ├── ui/                # Componentes base (Button, Badge, etc.)
│   │   └── features/          # Componentes específicos de features
│   ├── lib/                    # Utilitários
│   │   ├── supabase/          # Cliente Supabase (client, server, middleware)
│   │   ├── logger.ts          # Logger (Pino)
│   │   └── analytics.ts       # Analytics (Mixpanel)
│   └── proxy.ts                # Proxy para APIs externas
├── specs/                      # 👈 Especificações de features do /plan
│   └── [feature-name]/
│       ├── backlog.md         # Feature story + acceptance criteria + tasks
│       └── milestones.md      # (Opcional) Plano de milestones
├── templates/                  # Templates reutilizáveis
│   └── auth/                  # Template de autenticação
├── supabase/
│   ├── migrations/            # Migrations do banco de dados
│   └── seed.sql               # Dados iniciais
├── tests/                      # Testes E2E (Playwright)
│   └── fixtures/              # Setup e helpers de teste
├── scripts/                    # Scripts de automação
│   ├── setup-env.ts           # Setup de variáveis de ambiente
│   ├── templates.ts           # Gerenciamento de templates
│   └── workflow.ts            # Workflow de PR
└── assets/                     # Referências visuais (screenshots, designs)
```

## 🏗️ Stack

- **Framework**: Next.js 16 (React 19)
- **Estilo**: Tailwind CSS 4
- **Banco**: Supabase (PostgreSQL)
- **Deploy**: Vercel
- **Testes**: Playwright
- **CI/CD**: GitHub Actions

---

## 🎯 Fluxo Ideal

1. **Abre o Cursor**
2. **Usa `/design`** para criar o mockup:
   ```
   /design Cria um sistema de comentários onde os usuários podem 
   comentar nos posts e responder outros comentários
   ```
3. **Revisa o mockup** e aprova quando satisfeito
4. **A IA usa `/build`** para implementar automaticamente
5. **Testa a feature** e usa `/ship` quando pronto
6. **Aprova o PR** e **deploy automático** na Vercel! 🚀

---

## 🤝 Contribuindo

Este repositório é um testbed para melhorar o processo de desenvolvimento agentico. Contribuições focam em melhorar a precisão, profundidade e autonomia dos agentes.

### Modo Desenvolvimento (`.devmode`)

O arquivo `.devmode` marca que você está desenvolvendo o template em si, não apenas usando-o para construir apps.

**Quando usar:**
- Você está trabalhando em melhorias na infraestrutura do template
- Você está testando novos comandos ou workflows
- Você precisa usar scripts de teardown/reset do ambiente

**Como ativar:**
```bash
touch .devmode
```

**O que isso habilita:**
- Scripts de teardown (`scripts/teardown.sh`) podem ser executados
- Acesso a comandos administrativos do repositório
- Modo de desenvolvimento com permissões especiais

**⚠️ Importante**: O `.devmode` é ignorado pelo Git (não é commitado). Cada desenvolvedor cria o seu próprio quando necessário.

### Workflow de Contribuição

O processo de contribuição segue este ciclo:

#### 1. Trabalhar em uma Feature Específica

Trabalhe em melhorias para comandos, workflows, ou infraestrutura:

```bash
# Cria branch para a feature
git checkout -b feat/improve-build-validation

# Trabalha nas mudanças
# ... edita comandos, scripts, documentação ...
```

#### 2. Sistema de Teste para Avaliar Performance

Para features que impactam o processo de desenvolvimento, gere um sistema de teste que avalia a performance:

**Exemplo: Sistema OMS (Order Management System)**

O OMS tem sido usado como caso de teste recorrente para avaliar:
- Completude da aplicação
- Qualidade do código gerado
- Cobertura de testes E2E
- Tempo de execução
- Taxa de sucesso dos acceptance criteria


#### 3. Gerar Resultados (TBI)

Após executar o sistema de teste, gere um relatório de resultados:

- **Métricas coletadas**: Tempo, precisão, cobertura, etc.
- **Comparação com baseline**: Como a feature se compara ao estado anterior
- **Análise de impacto**: O que melhorou, o que piorou, o que precisa ajuste



#### 4. Gerar Branch de Teste Separada com Aplicação

Para validação final, gere uma branch separada que aplica a feature em um app completo: `/ship`.

**Por que uma branch separada?**
- Isola a aplicação da feature da implementação da feature em si
- Permite testar a feature em um contexto real
- Facilita comparação antes/depois
- Não polui a branch principal da feature

**Após validação:**
- Se tudo funcionar: Merge da feature principal
- Se houver problemas: Ajusta e repete o ciclo

**⚠️ Limpeza Importante:** Após validar a feature em um app completo, use o comando `/clean-up` na branch de teste para remover arquivos específicos do app (migrations, testes, mockups, rotas, etc.) e evitar que poluam o código base. O comando analisa automaticamente as diferenças com `main`, categoriza arquivos app-específicos vs infraestrutura, e permite incorporar melhorias de infraestrutura de volta ao `main` via PR. Veja [`.cursor/commands/clean-up.md`](.cursor/commands/clean-up.md) para detalhes completos.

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
