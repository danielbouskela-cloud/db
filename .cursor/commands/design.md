# Design Feature / Desenhar Funcionalidade

## Language / Idioma
Detect the user's language from their messages. Respond in **English** or **Portuguese (pt-BR)** accordingly.

**IMPORTANT**: Code, component names, file names, and technical artifacts must ALWAYS be in English, regardless of the conversation language.

---

## Overview / Visão Geral
**EN:** Create a visual mockup of your feature using our design system. This is "throwaway" UI code with mocked data — no backend connections yet.

**PT:** Crie um protótipo visual da sua funcionalidade usando nosso sistema de design. Este é um código de UI "descartável" com dados fictícios — sem conexões com backend ainda.

---

## Inputs / Entradas
- Feature name or description from the user / Nome ou descrição da funcionalidade
- Optional: Reference images, sketches, or competitor examples / Opcional: imagens de referência, esboços ou exemplos de concorrentes

---

## Steps / Etapas

### 1. Understand the Request / Entender o Pedido
- **EN:** Ask clarifying questions if the feature is vague. Identify the key screens/states needed (empty state, loading, success, error).
- **PT:** Faça perguntas de esclarecimento se a funcionalidade for vaga. Identifique as telas/estados necessários (estado vazio, carregando, sucesso, erro).

### 2. Check Existing Components / Verificar Componentes Existentes
- Read `src/components/ui/` to see available components
- Ler `src/components/ui/` para ver os componentes disponíveis
- Visit `/design-system` route in dev mode to see all variants
- Visitar a rota `/design-system` no modo dev para ver todas as variantes
- **STRICT RULE / REGRA ESTRITA**: If a component exists (Button, Badge, Banner, etc.), you MUST use it / Se um componente existe, você DEVE usá-lo

### 3. Create Mockup / Criar Protótipo
- Create file at `src/app/mockups/[feature-name]/page.tsx`
- Criar arquivo em `src/app/mockups/[nome-da-funcionalidade]/page.tsx`
- Use ONLY components from `@/components/ui`
- Usar APENAS componentes de `@/components/ui`
- Use `lucide-react` for icons / Usar `lucide-react` para ícones
- Mock all data inline (no API calls, no database) / Simular todos os dados inline (sem chamadas de API, sem banco de dados)

### 4. Feature-Specific Components / Componentes Específicos
- **EN:** If you need a new component that doesn't exist in `@/components/ui`:
  - Create it in `src/components/features/[feature-name]/`
  - NEVER duplicate existing UI primitives
  - Follow the same patterns as existing components
- **PT:** Se precisar de um componente novo que não existe em `@/components/ui`:
  - Crie em `src/components/features/[nome-da-funcionalidade]/`
  - NUNCA duplique primitivos de UI existentes
  - Siga os mesmos padrões dos componentes existentes

### 5. Styling Rules / Regras de Estilo
- Use Tailwind utility classes only / Usar apenas classes utilitárias do Tailwind
- Use semantic colors from the theme (e.g., `bg-background`, `text-primary`)
- Usar cores semânticas do tema (ex: `bg-background`, `text-primary`)
- NEVER use arbitrary hex codes or standard Tailwind colors
- NUNCA usar códigos hex arbitrários ou cores padrão do Tailwind
- Mobile-first responsive design / Design responsivo mobile-first

---

## Output / Resultado
- **EN:** A working mockup page the user can view at `http://localhost:3000/mockups/[feature-name]`
- **PT:** Uma página de protótipo funcional que o usuário pode ver em `http://localhost:3000/mockups/[nome-da-funcionalidade]`

---

## Success Message / Mensagem de Sucesso
- **EN:** "Your mockup is ready! View it at `/mockups/[feature-name]`. When you're happy with the design, use `/plan` to create a technical specification."
- **PT:** "Seu protótipo está pronto! Veja em `/mockups/[nome-da-funcionalidade]`. Quando estiver satisfeito com o design, use `/plan` para criar a especificação técnica."

## Context
@.cursor/rules/400-ui-design-system.mdc
