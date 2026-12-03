# Gaveta

Um lugar para reunir documentos, contas, notas fiscais, garantias e afins, com acesso compartilhado.

> Em construção: a API está no esqueleto, e o web ainda vai nascer dos próximos tickets.

## Stack

- Monorepo com pnpm workspaces: `apps/api`, `apps/web` e `packages/shared`
- API: Node 26 rodando o TypeScript direto (sem build), Fastify, Drizzle e PostgreSQL
- Web: React, Vite e shadcn/ui
- TypeScript 7, Biome e Vitest

## Requisitos

- Node 26 (versão em `.nvmrc`)
- pnpm 12 (versão fixada em `packageManager`)
- Docker, para o Postgres e o Mailpit de desenvolvimento e para os testes da API (Testcontainers)

## Começando

```sh
pnpm install
cp .env.example .env
docker compose up -d   # Postgres em localhost:55432, Mailpit em http://localhost:58025
pnpm db:migrate
pnpm dev               # API em http://localhost:3000/api/saude
```

## Comandos

| Comando            | O que faz                                                      |
| ------------------ | -------------------------------------------------------------- |
| `pnpm dev`         | Sobe a API com `node --watch`                                  |
| `pnpm lint`        | Biome (lint e formatação) no monorepo inteiro                  |
| `pnpm format`      | Aplica as correções do Biome                                   |
| `pnpm typecheck`   | TypeScript em todos os pacotes                                 |
| `pnpm test`        | Vitest em todos os pacotes; os testes da API sobem um Postgres |
| `pnpm db:generate` | Gera a migration `.sql` a partir do schema do Drizzle          |
| `pnpm db:migrate`  | Aplica as migrations pendentes no banco do `DATABASE_URL`      |

## Contribuindo

Commits seguem [Conventional Commits](https://www.conventionalcommits.org/pt-br/) em português e são validados pelo commitlint. Cada PR roda lint, typecheck e testes no GitHub Actions.
