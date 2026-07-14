# Setup

Prepare o projeto para rodar na sua máquina. Configuração única, mas segura para re-executar.

---

## Etapas

### 0. Mensagem de Boas-Vindas (SEMPRE MOSTRAR PRIMEIRO)

> 🎉 **Bem-vindo ao Vibe Coding!**
> Vou te ajudar a preparar tudo para começar a construir seu app.
> Esse processo leva 5-10 minutos, mas só precisa ser feito uma vez.
> Vamos lá? 🚀

---

### 1. Verificar Sistema
- Mac/Linux: Continuar
- Windows: Parar e orientar a instalar WSL2 (Ubuntu), reabrir projeto dentro do WSL

### 2. Instalar Homebrew (PASSO CRÍTICO)

**First, run this command to check if Homebrew is already installed:**

```bash
brew --version
```

**If the command returns a version number** → Skip to step 3.

**If the command fails ("command not found")** → Display this guide to the user:

---

## 📦 Como Instalar o Homebrew

O Homebrew é como uma "loja de ferramentas" para desenvolvedores. Instale em 3 passos simples:

---

## 1️⃣ Abrir o Terminal

O Terminal é como uma janela de conversa com seu computador.

**No Cursor:**

- Vá em **View** → **Terminal**
- Ou use o atalho: segure a tecla **Ctrl** e aperte a tecla do acento grave (a tecla ao lado do número 1, onde fica o til ~)

Uma janela escura vai aparecer na parte de baixo ou do lado da tela.

---

## 2️⃣ Copiar e Colar o Comando

Copie o comando abaixo e cole no Terminal:

/bin/bash -c "$(curl -fsSL https://raw.githubusercontent.com/Homebrew/install/HEAD/install.sh)"

Cole no Terminal com **Cmd+V** e pressione **Enter**.

---

## 3️⃣ Digite sua Senha

O Terminal vai pedir a senha do seu Mac (a mesma que você usa para desbloquear).

### ⚠️ ATENÇÃO: Isso é muito importante!

Quando você digitar sua senha, **NADA vai acontecer na tela**:

- Nenhum caractere aparece (nem bolinhas, nem asteriscos)
- O cursor não se move
- Parece que o teclado parou de funcionar

**Isso é normal!** É uma proteção de segurança do Mac.

Continue digitando sua senha normalmente e aperte **Enter**. Se errar, ele pede de novo.

---

## ⏳ Aguarde a Instalação

Pode demorar alguns minutos. Quando terminar, você verá uma mensagem de sucesso.

---

**🎉 Quando terminar a instalação do Homebrew, me avise aqui que eu verifico se deu tudo certo!**

---

**After user confirms, VERIFY installation by running:**

```bash
brew --version
```

**If still fails:** Ask user to close and reopen the terminal, or restart Cursor. The `brew` command might not be in PATH yet. If on Apple Silicon Mac, they may need to run:

```bash
echo 'eval "$(/opt/homebrew/bin/brew shellenv)"' >> ~/.zprofile
eval "$(/opt/homebrew/bin/brew shellenv)"
```

**Only proceed to step 3 after `brew --version` returns a valid version.**

---

### 3. Instalar Ferramentas

Quando Homebrew pronto, verificar/instalar: `node`, `git`, `gh`.

**Step 3.1: Check what's already installed**

```bash
node --version
git --version
gh --version
```

**Step 3.2: Install CLI tools (node, git, gh)**

```bash
brew install node git gh
```

(Homebrew will skip tools that are already installed)

---

### 4. Autenticar no GitHub

**Agent behavior (IDEMPOTENT):**

1. **FIRST**, run `gh auth status` to check if already authenticated
2. If output contains "Logged in to github.com" → **SKIP THIS STEP**, show success message and go to step 5
3. If NOT authenticated → Run the login flow below

**Step 4.1: Check if already authenticated**

```bash
gh auth status
```

**If already authenticated**, show this and skip to step 5:

###  ✅ **GitHub já está conectado!** Pulando para o próximo passo...

**If NOT authenticated**, continue with step 4.2:

---

**Step 4.2: Show instructions FIRST, then run the command**

## 🔐 Como Conectar sua Conta do GitHub

Vamos conectar o Cursor à sua conta do GitHub para que você possa salvar seu trabalho.

### ⚠️ ATENÇÃO: Leia as instruções abaixo ANTES de continuar!

Vou executar um comando que vai mostrar um **código de 8 caracteres** (tipo `8751-F437`).

Você vai precisar:
1. **Copiar o código** que aparece na caixa de execução
2. **Abrir o navegador** em https://github.com/login/device
3. **Colar o código** e autorizar

---

### 1️⃣ Após executar o comando, encontre o código

O terminal vai mostrar algo assim:

```
! First copy your one-time code: 8751-F437
Open this URL to continue in your web browser: https://github.com/login/device
```

**Copie o código** (o `8751-F437` ou similar).

---

### 2️⃣ Abra o GitHub no Navegador

Acesse: 👉 **https://github.com/login/device**

---

### 3️⃣ Faça Login no GitHub (se necessário)

Se você ainda não estiver logado no GitHub, faça login com seu email e senha.

---

### 4️⃣ Cole o Código

Na página do GitHub, cole ou digite o código que apareceu no terminal.

---

### 5️⃣ Autorize o Acesso

Clique no botão verde **"Authorize"**.

---

### ✅ Quando terminar, volte aqui!

O terminal vai mostrar "✓ Logged in" quando a autenticação for concluída.

---

**Agora vou executar o comando. Fique de olho na caixa abaixo para copiar o código! 👇**

```bash
gh auth login --web --git-protocol https
```

---

**After the command completes (user authenticates), verify with:**

```bash
gh auth status
```

If verification fails, ask user to try the process again.

---

### 5. Instalar Dependências

Instalar as dependências do projeto.

```bash
npm install
```

This may take a few minutes on the first run.

---

### 6. Instalar Docker Desktop

Docker é necessário para rodar o Supabase localmente.

**Step 6.1: Check if Docker is installed**

```bash
docker --version
```

**If the command returns a version number** → Skip to step 6.3.

**If the command fails ("command not found")** → Display this guide:

**⚠️ AGENT BEHAVIOR: DO NOT execute the brew install command. Show the instructions and wait for user confirmation.**

---

## 🐳 Como Instalar o Docker Desktop

O Docker permite rodar serviços como banco de dados no seu computador. Instale em 3 passos simples:

---

## 1️⃣ Abrir o Terminal

Se você ainda não tem o terminal aberto:

**No Cursor:**

- Vá em **View** → **Terminal**
- Ou use o atalho: segure a tecla **Ctrl** e aperte a tecla do acento grave (a tecla ao lado do número 1, onde fica o til ~)

---

## 2️⃣ Copiar e Colar o Comando

Copie o comando abaixo e cole no Terminal:

brew install --cask docker

Cole no Terminal com **Cmd+V** e pressione **Enter**.

---

## 3️⃣ Digite sua Senha

O Terminal vai pedir a senha do seu Mac (a mesma que você usa para desbloquear).

### ⚠️ ATENÇÃO: Isso é muito importante!

Quando você digitar sua senha, **NADA vai acontecer na tela**:

- Nenhum caractere aparece (nem bolinhas, nem asteriscos)
- O cursor não se move
- Parece que o teclado parou de funcionar

**Isso é normal!** É uma proteção de segurança do Mac.

Continue digitando sua senha normalmente e aperte **Enter**. Se errar, ele pede de novo.

---

## ⏳ Aguarde a Instalação

Pode demorar alguns minutos. Quando terminar, você verá uma mensagem de sucesso.

---

**🎉 Quando terminar a instalação do Docker, me avise aqui que eu verifico se deu tudo certo!**

---

**Step 6.2: Verify Docker installation**

**After user confirms, VERIFY installation by running:**

```bash
docker --version
```

**If still fails:** Ask user to close and reopen the terminal, or restart Cursor.

---

**Step 6.3: Start Docker Desktop**

Now we need to start Docker Desktop.

Agora precisamos iniciar o Docker Desktop.

**Agent behavior:** Open Docker Desktop app:

```bash
open -a Docker
```

---

## 🐳 Configurar Docker Desktop

O Docker Desktop foi aberto! 👆

---

### ⚙️ Assistente de Configuração

Se aparecer o assistente de configuração:

1. **Accept Terms** → Clique em "Accept" nos termos de uso
2. **Skip Sign In** → Você NÃO precisa criar conta. Procure por "Continue without signing in" ou "Skip"
3. **Configuration** → Aceite as configurações padrão
4. **Finish** → Clique em "Finish" ou "Done"

---

### ⏳ Aguarde o Docker Iniciar

O ícone do Docker aparece na barra de menu (topo da tela).

**Status:**
- 🟡 Amarelo/Animando = Iniciando...
- 🟢 Verde/Parado = Pronto!

Pode levar 30-60 segundos na primeira vez.

---

**🎉 Quando o Docker estiver rodando (ícone verde/parado), me avise!**

---

**Step 6.4: Verify Docker is running**

**Agent behavior:** After user confirms, verify Docker is running:

```bash
docker info > /dev/null 2>&1 && echo "✅ Docker is running" || echo "❌ Docker is not running"
```

**If Docker is not running:** Ask user to wait a bit more or check if Docker Desktop is open.

---

### 7. Iniciar Supabase Local

Iniciar o Supabase localmente usando Docker.

**Step 7.1: Start Supabase**

```bash
npx supabase start
```

This will download and start the Supabase containers (first time takes 2-5 minutes).

---

**Step 7.2: Auto-generate .env.local from local Supabase**

**Agent behavior:** After supabase starts, get the credentials and create .env.local:

```bash
# Get local Supabase credentials and create .env.local
API_URL=$(npx supabase status --output json 2>/dev/null | grep -o '"API URL": "[^"]*"' | cut -d'"' -f4)
ANON_KEY=$(npx supabase status --output json 2>/dev/null | grep -o '"anon key": "[^"]*"' | cut -d'"' -f4)
SERVICE_KEY=$(npx supabase status --output json 2>/dev/null | grep -o '"service_role key": "[^"]*"' | cut -d'"' -f4)

cat > .env.local << EOF
# Supabase Local Development (auto-generated by /setup)
SUPABASE_PROJECT_ID=local
NEXT_PUBLIC_SUPABASE_URL=${API_URL}
NEXT_PUBLIC_SUPABASE_ANON_KEY=${ANON_KEY}
SUPABASE_SERVICE_ROLE_KEY=${SERVICE_KEY}

# App Config
NEXT_PUBLIC_SITE_URL=http://localhost:3000

# Logging
LOG_LEVEL=debug
EOF

echo "✅ .env.local created with local Supabase credentials"
```

---

**Step 7.3: Verify credentials**

```bash
npm run test:supabase
```

**If test passes:** Show success and continue to step 8.

**Se falhar com erro 502:** Ver `.cursor/patterns/supabase-recovery.md` - agente executa automaticamente.

---

### 8. Iniciar Servidor de Desenvolvimento

**Step 8.1: Start the development server**

```bash
npm run dev
```

**Step 8.2: Verify everything works**

Open http://localhost:3000 in your browser. If you see the app, success! 🎉

> ✅ **Servidor rodando!**
> - App: http://localhost:3000
> - Supabase Studio: http://localhost:54323
> Para iniciar novamente, use `/run-server`.

---

## Mensagem de Sucesso
> "Seu projeto está pronto! Supabase rodando em http://localhost:54323. Use `/design` para criar algo novo. Para reiniciar servidor: `/run-server`."

---

## Problemas Comuns

Ver `.cursor/commands/setup-troubleshooting.md` para soluções de problemas comuns.

