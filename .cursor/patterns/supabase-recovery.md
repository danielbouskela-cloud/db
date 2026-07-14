# Supabase 502 Recovery

Se Supabase retornar erro 502 ("An invalid response was received from the upstream server"):

```bash
npx supabase stop && npx supabase start && [retry command]
```

**Comportamento do agente**: Executar automaticamente. NUNCA pedir ao usuário para fazer isso manualmente.

