## Kanban 2.0 (Task Tracker)

Projeto de Kanban/Task Tracker feito para a faculdade, com autenticação e organizações (workspaces), boards, listas, cards, logs de atividade, imagens do Unsplash e (opcional) assinatura via Stripe.

### Stack
- **Next.js (App Router)** + **Server Actions**
- **React**
- **Prisma**
- **PostgreSQL (Vercel Postgres)**
- **TailwindCSS**
- **Clerk** (auth + organizações)
- **Stripe** (opcional)
- **Unsplash** (opcional)

---

## Rodando localmente (com Postgres no Docker)

### Pré-requisitos
- **Node.js** (recomendado: LTS)
- **Docker + Docker Compose**

### 1) Instalar dependências

```bash
npm i
```

### 2) Subir o Postgres local

```bash
npm run db:up
```

### 3) Configurar variáveis de ambiente

Este repositório tem um template: **`env.example.txt`**.

Crie **`.env.local`** (para o Next) e **`.env`** (para o Prisma CLI), copiando o template e preenchendo:

- **Banco (Docker local)**

```env
DATABASE_URL="postgresql://kanban:kanban@localhost:5432/kanban?schema=public"
DIRECT_URL="postgresql://kanban:kanban@localhost:5432/kanban?schema=public"
```

- **Clerk (obrigatório para login/organizações)**

```env
NEXT_PUBLIC_CLERK_PUBLISHABLE_KEY=
CLERK_SECRET_KEY=
NEXT_PUBLIC_CLERK_SIGN_IN_URL=/sign-in
NEXT_PUBLIC_CLERK_SIGN_UP_URL=/sign-up
NEXT_PUBLIC_CLERK_AFTER_SIGN_IN_URL=/select-org
NEXT_PUBLIC_CLERK_AFTER_SIGN_UP_URL=/select-org
```

- **Unsplash (opcional)**

```env
NEXT_PUBLIC_UNSPLASH_ACCESS_KEY=
```

- **Stripe (opcional)**

```env
STRIPE_API_KEY=
STRIPE_WEBHOOK_SECRET=
NEXT_PUBLIC_APP_URL=http://localhost:3000
```

> Dica: sem as chaves do Clerk, você verá mensagens como **“Clerk is in keyless mode”** no desenvolvimento.

### 4) Criar/atualizar tabelas no banco (Prisma)

Use o script que já carrega `.env.local` e `.env` automaticamente:

```bash
npm run prisma:push
```

### 5) Rodar o app

```bash
npm run dev
```

---

## Clerk (Auth + Organizações) — checklist importante

### Invite levando para `*.accounts.dev` e não voltando para `localhost`
Se ao aceitar um convite o Clerk abrir uma tela dizendo que **não consegue redirecionar para sua aplicação**, você precisa permitir redirects/origins no **Clerk Dashboard**:

- **Allowed redirect URLs**: `http://localhost:3000/*`
- **Allowed origins**: `http://localhost:3000`

---

## Deploy (Vercel)
- Configure as **Environment Variables** na Vercel (as mesmas do `.env.local`).
- Use **Vercel Postgres** (recomendado) e conecte o Prisma pelas variáveis corretas.
- Configure o **Stripe Webhook** apontando para: `/api/webhook`.

### Vercel Postgres + Prisma (env vars)
Quando você cria um banco no Vercel Postgres, a Vercel injeta várias variáveis.
As mais importantes para Prisma são:

- **`DATABASE_URL`**: use o valor de **`POSTGRES_PRISMA_URL`** (pooling/pgbouncer)
- **`DIRECT_URL`**: use o valor de **`POSTGRES_URL_NON_POOLING`** (conexão direta, usada por migrations)

> Observação (Vercel + Clerk): se você ver `Missing publishableKey` com `MIDDLEWARE_INVOCATION_FAILED`,
> adicione também a env var **`CLERK_PUBLISHABLE_KEY`** (mesmo valor do `NEXT_PUBLIC_CLERK_PUBLISHABLE_KEY`).

Depois rode o deploy normalmente — a Vercel executa o build, e você pode rodar migrations com:
`npm run prisma:migrate:deploy` (em ambiente de CI/preview/prod, se você escolher usar migrations).

---

## Scripts úteis
- `npm run db:up`: sobe o Postgres do Docker
- `npm run db:down`: derruba o MySQL do Docker
- `npm run prisma:push`: aplica o schema no banco (carrega `.env.local` e `.env`)
- `npm run prisma:migrate:dev`: cria/aplica migrations em dev
- `npm run prisma:migrate:deploy`: aplica migrations (CI/produção)
- `npm run build`: build de produção

---

## Publicar no GitHub (kanban2.0)

…or create a new repository on the command line

```bash
echo \"# kanban2.0\" >> README.md
git init
git add README.md
git commit -m \"first commit\"
git branch -M main
git remote add origin https://github.com/VinihAugs/kanban2.0.git
git push -u origin main
```

…or push an existing repository from the command line

```bash
git remote add origin https://github.com/VinihAugs/kanban2.0.git
git branch -M main
git push -u origin main
```
