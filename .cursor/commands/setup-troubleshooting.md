# Setup Troubleshooting

Problemas comuns durante o setup e suas soluções.

## Homebrew não funciona após instalação

**Causa:** Apple Silicon precisa adicionar ao PATH.

```bash
echo 'eval "$(/opt/homebrew/bin/brew shellenv)"' >> ~/.zprofile
eval "$(/opt/homebrew/bin/brew shellenv)"
brew --version
```

Se Intel Mac, use `/usr/local/bin/brew` ao invés de `/opt/homebrew/bin/brew`.

## Senha não aparece no terminal

Normal! Terminal esconde senha por segurança. Continue digitando e aperte Enter.

## Permission denied

Adicione `sudo` antes do comando: `sudo [comando]`

## npm install demora/trava

```bash
# Cancele com Ctrl+C, limpe cache e tente novamente
npm cache clean --force
npm install
```

## GitHub CLI pede login toda hora

```bash
gh auth login
# Escolha GitHub.com > Login with web browser
```

## Command not found (node/git/gh)

```bash
brew install node git gh
```

## Docker não inicia

1. Verifique ícone na barra de menu
2. Se animando, aguarde 1-2 min
3. `open -a Docker`
4. Se falhar, reinicie o computador

## Supabase start demora/trava

Primeira vez pode demorar 5-10 min (download ~1GB). Se travar 15+ min:

```bash
npx supabase stop
npx supabase start
```

## Erro de conexão com Supabase

```bash
docker info              # Docker rodando?
npx supabase status     # Supabase rodando?
npx supabase start      # Se não, inicie
npm run test:supabase   # Teste conexão
```

## Cannot connect to Docker daemon

```bash
open -a Docker
# Aguarde ícone ficar verde/parado
```

## Recriar .env.local

```bash
npx supabase stop
npx supabase start
# Rode /setup novamente para gerar .env.local
```


