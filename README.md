# Controle de Estoque – Gestão de Brindes Corporativos

Dashboard completo para gestão de brindes corporativos com autenticação, métricas em tempo real e fluxo de estoque.

## Stack

- Next.js 14 (App Router) + TypeScript
- TailwindCSS + shadcn/ui
- Prisma ORM + PostgreSQL
- React Hook Form + Zod
- TanStack Table
- Recharts (pronto para expansão)
- NextAuth (credenciais)

## Requisitos

- Node.js 18+
- PostgreSQL disponível

## Configuração

1. Instale dependências:

```bash
npm install
```

2. Crie o arquivo `.env` baseado no exemplo:

```bash
cp .env.example .env
```

3. Configure as variáveis do `.env`:

```
DATABASE_URL="postgresql://USER:PASSWORD@HOST:PORT/DATABASE"
NEXTAUTH_URL="http://localhost:3000"
NEXTAUTH_SECRET="sua-chave-secreta"
ADMIN_EMAIL="admin@empresa.com"
ADMIN_PASSWORD="admin123"
```

4. Rode as migrations do Prisma:

```bash
npm run prisma:migrate
```

5. Rode a seed do banco:

```bash
npm run prisma:seed
```

6. Inicie a aplicação:

```bash
npm run dev
```

Acesse `http://localhost:3000` e faça login com as credenciais configuradas.

## Scripts úteis

- `npm run prisma:generate` — gera o Prisma Client
- `npm run prisma:migrate` — cria/atualiza o banco
- `npm run prisma:seed` — popula dados iniciais
