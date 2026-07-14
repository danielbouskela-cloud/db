# Setup Project / Configurar Projeto

## Language / Idioma
Detect the user's language from their messages. Respond in **English** or **Portuguese (pt-BR)** accordingly. All instructions, questions, and success messages should match the user's language.

**IMPORTANT**: Code, commits, branch names, file names, and technical artifacts must ALWAYS be in English, regardless of the conversation language.

---

## Overview / Visão Geral
**EN:** Get the project up and running on your machine. This is a one-time setup, but it's safe to run again if needed.

**PT:** Prepare o projeto para rodar na sua máquina. Essa configuração é feita uma vez, mas pode ser executada novamente sem problemas.

---

## Steps / Etapas

### 0. Welcome Message / Mensagem de Boas-Vindas (ALWAYS SHOW FIRST)

**Before doing ANYTHING else**, display this welcome message:

---

**PT (default for this project):**

## 🎉 **Bem-vindo ao Vibe Coding!**

Vou te ajudar a preparar tudo para você começar a construir seu app.
Esse processo leva uns 5-10 minutos, mas só precisa ser feito uma vez.

Vamos lá? 🚀

**EN:**

## 🎉 **Welcome to Vibe Coding!**

I'll help you get everything ready to start building your app.
This process takes about 5-10 minutes, but only needs to be done once.

Let's go! 🚀

---

### 1. Check Your System / Verificar Sistema
- **EN:** Detect if you're on Mac or Windows
  - If Windows: Stop and guide user to install WSL2 (Ubuntu), then reopen the project inside WSL
  - If Mac/Linux: Continue
- **PT:** Detectar se está no Mac ou Windows
  - Se Windows: Parar e orientar o usuário a instalar WSL2 (Ubuntu), depois reabrir o projeto dentro do WSL
  - Se Mac/Linux: Continuar

### 2. Install Homebrew / Instalar Homebrew (CRITICAL STEP - MUST VERIFY)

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

### 3. Install Required Tools / Instalar Ferramentas

Once Homebrew is ready, check/install: `node`, `git`, `gh`.

Quando o Homebrew estiver pronto, verificar/instalar: `node`, `git`, `gh`.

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

### 4. Authenticate GitHub CLI / Autenticar no GitHub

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

### 5. Install Dependencies / Instalar Dependências

First, let's install the project dependencies.

Primeiro, vamos instalar as dependências do projeto.

```bash
npm install
```

This may take a few minutes on the first run.

---

### 6. Install Docker Desktop / Instalar Docker Desktop

Docker is needed to run Supabase locally.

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

### 7. Start Local Supabase / Iniciar Supabase Local

Now we'll start Supabase locally using Docker.

Agora vamos iniciar o Supabase localmente usando Docker.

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

**If test fails:** Something went wrong with Supabase. Try:

```bash
npx supabase stop
npx supabase start
```

---

### 8. Start Dev Server / Iniciar Servidor de Desenvolvimento

**Step 8.1: Start the development server**

```bash
npm run dev
```

**Step 8.2: Verify everything works**

Open http://localhost:3000 in your browser. If you see the app, success! 🎉

**PT:**
> ✅ **Servidor rodando!**
>
> - App: http://localhost:3000
> - Supabase Studio: http://localhost:54323
>
> Para iniciar o servidor novamente depois, use `/run-server`.

**EN:**
> ✅ **Server running!**
>
> - App: http://localhost:3000
> - Supabase Studio: http://localhost:54323
>
> To start the server again later, use `/run-server`.

---

## Success Message / Mensagem de Sucesso
- **EN:** "Your project is ready! Supabase is running locally at http://localhost:54323. You can now use `/design` to start creating something new. To start the server again later, use `/run-server`."
- **PT:** "Seu projeto está pronto! O Supabase está rodando localmente em http://localhost:54323. Agora você pode usar `/design` para começar a criar algo novo. Para iniciar o servidor novamente depois, use `/run-server`."

---

## FAQ / Problemas Comuns

Use this section to help users troubleshoot common issues. Match the user's language.

---

### ❓ "Instalei o Homebrew mas o comando `brew` não funciona"

**Causa:** No Mac com chip Apple Silicon (M1, M2, M3), o Homebrew é instalado em `/opt/homebrew` e precisa ser adicionado ao PATH.

**Solução:**

> Parece que o Homebrew foi instalado, mas seu terminal ainda não sabe onde encontrá-lo. Vamos resolver isso:
>
> Cole estes dois comandos no terminal, um de cada vez:

```bash
echo 'eval "$(/opt/homebrew/bin/brew shellenv)"' >> ~/.zprofile
```

```bash
eval "$(/opt/homebrew/bin/brew shellenv)"
```

> Agora tente de novo:

```bash
brew --version
```

**Se ainda não funcionar:** Feche o terminal completamente (não só a aba) e abra novamente, ou reinicie o Cursor.

---

### ❓ "Digitei minha senha mas nada acontece / não aparece nada"

**Causa:** O terminal esconde sua senha por segurança — é como se o teclado parasse de funcionar, mas está funcionando.

**Solução:**

Isso é normal! Quando você digita sua senha no terminal:
- **Nenhum caractere aparece** — nem bolinhas, nem asteriscos
- **O cursor não se move**
- **Parece que o teclado parou de funcionar** — mas está funcionando!
- Continue digitando sua senha normalmente e aperte **Enter**
- Se errar, ele vai pedir de novo

---

### ❓ "Erro de permissão / Permission denied"

**Causa:** Alguns comandos precisam de permissão de administrador.

**Solução:**

> Se aparecer "Permission denied", tente adicionar `sudo` antes do comando:

```bash
sudo [comando que deu erro]
```

> O terminal vai pedir sua senha (lembre: ela não aparece enquanto você digita).

---

### ❓ "npm install demora muito / trava"

**Causa:** Primeira instalação baixa muitos pacotes. Conexão lenta pode causar timeout.

**Solução:**

> A primeira instalação pode demorar alguns minutos. Se travar por mais de 10 minutos:

1. Cancele com `Ctrl+C`
2. Limpe o cache:

```bash
npm cache clean --force
```

3. Tente novamente:

```bash
npm install
```

---

### ❓ "GitHub CLI pede login toda hora"

**Causa:** Token de autenticação expirou ou não foi salvo.

**Solução:**

> Vamos fazer login novamente no GitHub:

```bash
gh auth login
```

> Siga as instruções na tela. Escolha "GitHub.com" e "Login with a web browser".

---

### ❓ "Erro: Command not found (node/git/gh)"

**Causa:** A ferramenta não está instalada ou o terminal não encontra ela.

**Solução:**

```bash
brew install node git gh
```

---

### ❓ "Meu Mac é Intel, não Apple Silicon"

**Causa:** Macs Intel usam caminhos diferentes para o Homebrew.

**Identificação:** Se o Mac for Intel, o Homebrew fica em `/usr/local` em vez de `/opt/homebrew`.

**Solução:** O comando de instalação do Homebrew detecta automaticamente. Se precisar adicionar ao PATH:

```bash
echo 'eval "$(/usr/local/bin/brew shellenv)"' >> ~/.zprofile
eval "$(/usr/local/bin/brew shellenv)"
```

---

### ❓ "Docker Desktop não inicia / demora muito"

**Causa:** Primeira inicialização do Docker pode demorar. Às vezes precisa de reinício.

**Solução:**

> 1. Verifique se o Docker Desktop está aberto (ícone na barra de menu)
> 2. Se o ícone estiver animando, aguarde 1-2 minutos
> 3. Se não aparecer, tente abrir manualmente: `open -a Docker`
> 4. Se ainda não funcionar, reinicie o computador

---

### ❓ "Supabase start demora muito / trava"

**Causa:** Primeira execução baixa imagens Docker (~1GB). Conexão lenta pode demorar.

**Solução:**

> A primeira vez pode demorar 5-10 minutos. Se travar por mais de 15 minutos:

1. Cancele com `Ctrl+C`
2. Pare o Supabase:

```bash
npx supabase stop
```

3. Tente novamente:

```bash
npx supabase start
```

---

### ❓ "Erro de conexão com Supabase"

**Causa:** Supabase local não está rodando ou credenciais incorretas.

**Solução:**

> 1. Verifique se o Docker está rodando:

```bash
docker info
```

> 2. Verifique se o Supabase está rodando:

```bash
npx supabase status
```

> 3. Se não estiver rodando, inicie:

```bash
npx supabase start
```

> 4. Execute o teste de conexão:

```bash
npm run test:supabase
```

---

### ❓ "Erro: Cannot connect to Docker daemon"

**Causa:** Docker Desktop não está rodando.

**Solução:**

```bash
open -a Docker
```

> Aguarde o ícone do Docker ficar verde/parado na barra de menu.

---

### ❓ "Como recrio o .env.local?"

**Solução:**

> Se precisar recriar as credenciais locais:

```bash
# Para o Supabase se estiver rodando
npx supabase stop

# Inicia novamente e recria .env.local
npx supabase start
```

> Depois rode o script do /setup para gerar o .env.local novamente.

---

## Context
@.cursor/rules/000-persona.mdc
