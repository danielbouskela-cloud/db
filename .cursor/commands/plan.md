# Plan Feature / Planejar Funcionalidade

## Language / Idioma
Detect the user's language from their messages. Respond in **English** or **Portuguese (pt-BR)** accordingly.

**IMPORTANT**: Specification documents, code examples, SQL schemas, and technical artifacts must ALWAYS be in English, regardless of the conversation language.

---

## Overview / Visão Geral
**EN:** Create a detailed technical specification before writing any production code. This ensures we think through edge cases, security, and database design upfront.

**PT:** Crie uma especificação técnica detalhada antes de escrever qualquer código de produção. Isso garante que pensemos em casos extremos, segurança e design do banco de dados antecipadamente.

---

## Inputs / Entradas
- The mockup created by `/design` / O protótipo criado pelo `/design`
- User feedback or additional requirements / Feedback do usuário ou requisitos adicionais

---

## Steps / Etapas

### 1. Review the Mockup / Revisar o Protótipo
- Read the mockup files in `src/app/mockups/[feature-name]/`
- Ler os arquivos do protótipo em `src/app/mockups/[nome-da-funcionalidade]/`
- Identify all interactive elements and data requirements
- Identificar todos os elementos interativos e requisitos de dados

### 2. Ask Clarifying Questions / Fazer Perguntas de Esclarecimento
- Use plain language (not technical jargon) / Usar linguagem simples (não jargão técnico)
- Focus on user behavior and edge cases / Focar no comportamento do usuário e casos extremos:
  - **EN:** "What happens if the user clicks X twice?" / "Should this data be visible to everyone or just the owner?" / "What should we show while the data is loading?"
  - **PT:** "O que acontece se o usuário clicar em X duas vezes?" / "Esses dados devem ser visíveis para todos ou só para o dono?" / "O que devemos mostrar enquanto os dados carregam?"

### 3. Create Specification Document / Criar Documento de Especificação
- Create `specs/[feature-name].md` with the following sections:
- Criar `specs/[nome-da-funcionalidade].md` com as seguintes seções:

#### a) User Stories / Histórias de Usuário
- Who is the user? / Quem é o usuário?
- What do they want to accomplish? / O que eles querem realizar?
- What does success look like? / Como é o sucesso?

#### b) Database Schema / Esquema do Banco de Dados
- Define tables, columns, and relationships / Definir tabelas, colunas e relacionamentos
- Use SQL syntax compatible with Supabase/Postgres
- Usar sintaxe SQL compatível com Supabase/Postgres
- Include data types and constraints / Incluir tipos de dados e restrições

#### c) Security Rules (RLS) / Regras de Segurança (RLS)
- Who can read this data? / Quem pode ler esses dados?
- Who can create/update/delete? / Quem pode criar/atualizar/deletar?
- Define Row Level Security policies / Definir políticas de Row Level Security

#### d) Server Actions (API)
- List each action with its inputs and outputs / Listar cada ação com suas entradas e saídas
- Use the Result Pattern: `{ success: boolean, data?: T, error?: string }`
- Usar o padrão Result: `{ success: boolean, data?: T, error?: string }`
- Define validation rules / Definir regras de validação

#### e) Test Strategy / Estratégia de Testes
- List critical user flows to test / Listar fluxos críticos de usuário para testar
- Identify edge cases / Identificar casos extremos

---

## Output / Resultado
- **EN:** A complete specification document at `specs/[feature-name].md`
- **PT:** Um documento de especificação completo em `specs/[nome-da-funcionalidade].md`

---

## Success Message / Mensagem de Sucesso
- **EN:** "Your plan is ready! Review it and let me know if anything needs adjustment. When you're satisfied, use `/build` to start implementation."
- **PT:** "Seu plano está pronto! Revise e me avise se algo precisar de ajuste. Quando estiver satisfeito, use `/build` para começar a implementação."

## Context
@.cursor/rules/700-database.mdc
@.cursor/rules/500-security.mdc
@.cursor/rules/301-backend-guidelines.mdc
@.cursor/rules/600-tests.mdc
