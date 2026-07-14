# Run Server

Iniciar o servidor de desenvolvimento local com Docker e Supabase.

---

## Algoritmo Otimista

Execute estes comandos na ordem. Se funcionar, pronto! Se falhar, consulte a tabela de troubleshooting abaixo.

```bash
npm run db:reset
npm run dev
```

**Se funcionar:**
- ✅ App: http://localhost:3000
- ✅ Supabase Studio: http://localhost:54323
- O servidor atualiza automaticamente quando você salva arquivos
- Para parar: `Ctrl+C`

---

## Troubleshooting

Se os comandos acima falharem, use esta tabela para diagnosticar e corrigir:

| Hipótese | Como Validar | Como Corrigir |
|----------|--------------|---------------|
| **Porta 3000 já em uso** | `lsof -i :3000` | `lsof -ti:3000 \| xargs kill -9` ou `npm run dev -- -p 3001` |
| **Supabase não está online** | `npx supabase status` | `npx supabase start` |
| **Docker não está online** | `docker info > /dev/null 2>&1 && echo "OK" \|\| echo "OFFLINE"` | `open -a Docker` (aguarde 30-60s até o ícone ficar verde) |
| **npm não funciona** | `npm --version` | Execute `/setup` primeiro para configurar o ambiente |
| **.env.local ausente** | `test -f .env.local && echo "OK" \|\| echo "MISSING"` | `npm run setup:env` |
| **Erro 502 no Supabase** | `npm run test:supabase` | `npx supabase stop && npx supabase start` |
| **Dependências não instaladas** | `test -d node_modules && echo "OK" \|\| echo "MISSING"` | `npm install` |

---

## Parando o Servidor

**Stop dev server:** Pressione `Ctrl+C` no terminal

**Stop Supabase (opcional):**

```bash
npx supabase stop
```

---

## Pré-requisitos

Este comando assume que o setup foi concluído (`/setup`). Se falhar consistentemente, oriente a rodar `/setup` primeiro.
