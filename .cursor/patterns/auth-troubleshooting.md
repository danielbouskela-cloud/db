# Auth Troubleshooting Pattern

Quando encontrar QUALQUER erro relacionado a autenticação:

```
read_file: .cursor/rules/702-auth-troubleshooting.mdc
```

**Comportamento do agente**: Ler e aplicar os 3 fixes em ordem ANTES de tentar qualquer outra estratégia de debug.

## Quick Reference

| Erro | Fix |
|------|-----|
| `infinite recursion detected in policy` | Fix #1: RLS com SECURITY DEFINER function |
| Login falha com credenciais corretas | Fix #2: Colunas faltando no seed de auth.users |
| `permission denied`, 502 errors | Fix #3: Adicionar SECURITY DEFINER na trigger function |

**⛔ NUNCA** pular para outras soluções sem tentar os 3 fixes primeiro.

