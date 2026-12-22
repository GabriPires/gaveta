# Gaveta

Um lugar para reunir documentos, contas, notas fiscais, garantias e afins, com acesso compartilhado.

> Em construção: a API e o web estão no esqueleto, ainda sem as funcionalidades do domínio.

## Stack

- Monorepo com pnpm workspaces: `apps/api`, `apps/web` e `packages/shared`
- API: Node 26 rodando o TypeScript direto (sem build), Fastify, Drizzle e PostgreSQL
- Web: SPA com React, Vite, TanStack Router e Query, e shadcn/ui (Base UI e Tailwind 4)
- Produção: um único container, com a API servindo `/api` e o web compilado em `/`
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
pnpm permitidos adicionar voce@exemplo.com   # o cadastro é só por convite ou pela Lista de permitidos
pnpm dev               # web em http://localhost:5173, API em http://localhost:3000/api/saude
```

Os e-mails do desenvolvimento (o link de confirmação do cadastro, por exemplo) chegam ao Mailpit, em http://localhost:58025.

## Comandos

| Comando                           | O que faz                                                      |
| --------------------------------- | -------------------------------------------------------------- |
| `pnpm dev`                        | Sobe a API (`node --watch`) e o Vite, com proxy de `/api`      |
| `pnpm lint`                       | Biome no monorepo inteiro, e o teste ao lado de cada arquivo   |
| `pnpm format`                     | Aplica as correções do Biome                                   |
| `pnpm typecheck`                  | TypeScript em todos os pacotes                                 |
| `pnpm test`                       | Vitest em todos os pacotes; os testes da API sobem um Postgres |
| `pnpm --filter @gaveta/web build` | Compila o web em `apps/web/dist`                               |
| `pnpm db:generate`                | Gera a migration `.sql` a partir do schema do Drizzle          |
| `pnpm db:migrate`                 | Aplica as migrations pendentes no banco do `DATABASE_URL`      |
| `pnpm app-descartavel`            | Sobe o app com dados fictícios, em portas e banco próprios     |
| `pnpm permitidos <comando>`       | Gere a Lista de permitidos: `adicionar`, `remover` e `listar`  |

## Imagem de produção

O `Dockerfile` compila o web e roda a API, que serve o web em `/` e a API em `/api`. Quando o navegador abre uma tela do web (um GET que pede HTML) num endereço que não existe como arquivo, a API entrega o `index.html`, e o roteador do web resolve a tela. Um arquivo que falta, como um script de um build antigo, recebe 404, assim como uma rota da API que não existe.

```sh
docker build -t gaveta .
docker run --rm -p 3000:3000 --env-file .env.producao gaveta
```

A API espera um proxy na frente dela, como o do Coolify: o limite de tentativas de entrar conta por IP, e o IP do cliente é o último que o proxy acrescenta ao `X-Forwarded-For`. Sem proxy, quem acessa a porta direto pode escrever esse cabeçalho e escapar do limite.

O arquivo de ambiente traz todas as variáveis do `.env.example`, com o `BASE_URL` no endereço em que o Gaveta é aberto e um `BETTER_AUTH_SECRET` novo. Dentro do container, a Lista de permitidos é gerida pelo mesmo comando, sem o pnpm:

```sh
node apps/api/src/modules/acesso/cli/lista-de-permitidos.ts adicionar voce@exemplo.com
```

## Contribuindo

Commits seguem [Conventional Commits](https://www.conventionalcommits.org/pt-br/) em português e são validados pelo commitlint. Cada PR roda lint, typecheck e testes no GitHub Actions.
