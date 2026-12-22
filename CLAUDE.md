# Gaveta

Aplicação web para reunir documentos, contas, notas fiscais, garantias e afins num só lugar, com acesso compartilhado entre as pessoas de uma mesma casa.

## Repositório público

Este repositório é público, e as issues e os PRs também. Nada que identifique pessoas reais entra em arquivos, commits, issues ou PRs: nomes, e-mails, telefones, endereços, números de documentos, valores reais, nem decisões explicadas por contexto pessoal. Decisões se justificam pelo produto e pela técnica.

- Dados de exemplo, seeds e fixtures de teste são sempre fictícios. Nunca use um documento, conta ou nota fiscal real como fixture.
- Segredos ficam no `.env`, fora do git. Só o `.env.example` é versionado, com valores de exemplo.
- Os commits saem com o e-mail noreply do GitHub. Num clone novo, configure `git config user.email` com ele antes do primeiro commit.

## Monorepo

- pnpm workspaces: `apps/api`, `apps/web` e `packages/shared` (os schemas Zod do contrato, importados pelo nome do workspace).
- Node 26 (`.nvmrc`) e pnpm 12 (`packageManager` no `package.json`). O `engineStrict` barra a instalação com outra versão do Node.
- Os apps nascem dos specs e tickets feitos com os skills do mattpocock (`/to-spec`, `/to-tickets`, `/implement`), seguindo os padrões abaixo. Cada decisão nova e difícil de reverter vira um ADR em `docs/adr/`.

## Stack e padrões

Os nomes do domínio vêm do `GLOSSARY.md`, em português. O vocabulário técnico fica em inglês: `modules/bens/use-cases/cadastrar-bem.ts`, `makeCadastrarBem` (ADR 0010). TypeScript 7 e Biome para lint e formatação (ADR 0009).

### API (`apps/api/src`, importado como `#/`)

- Fastify, com a entrada validada pelos schemas de `packages/shared` (ADR 0006).
- `modules/<módulo>/`, um por conceito do domínio:
  - `use-cases/`: uma fábrica por caso de uso, que recebe as portas e devolve a função;
  - `repository/`: a porta, o adaptador em memória, o adaptador Drizzle e a suíte de contrato que roda nos dois;
  - `http/`: as rotas.
- A injeção é manual, montada num único ponto. Uma porta só existe quando há dois adaptadores (o de produção e o de teste).
- Todo repositório nasce preso à Casa da sessão (`forCasa(casaId)`), e toda rota tem um teste mostrando que uma Casa não enxerga nem altera os registros de outra (ADR 0007).
- Todo registro tem a autoria (`colunasDeAutoria` no Drizzle, `autoriaSchema` no contrato): quem criou e quando, e quem alterou por último e quando, com o nome de quem fez (ADR 0014).
- Autenticação pelo Better Auth (ADR 0008).
- PostgreSQL com Drizzle. O schema muda por `drizzle-kit generate` e depois `migrate`, com o `.sql` commitado. Dinheiro em centavos inteiros (ADR 0005).
- As tarefas agendadas (Lembretes, Contas geradas pela Recorrência) rodam no processo da API, ao subir e a cada hora. Cada uma processa tudo o que venceu desde a última execução e pode rodar de novo sem duplicar nada (ADR 0004).
- Os Anexos passam pela interface de armazenamento e só saem pela API, para Membros da Casa (ADR 0011).
- As variáveis de ambiente são validadas com Zod ao subir, e todas aparecem no `.env.example`.

### Web (`apps/web/src`, importado como `@/`)

- SPA com React e Vite. Em produção, um único container: a API em `/api` e o SPA compilado em `/` (ADR 0006).
- `routes/`: as rotas do TanStack Router, só com o carregamento dos dados e a tela.
- `modules/<módulo>/`: as telas, os `hooks/` do TanStack Query e os `components/` usados só nesse módulo.
- `api/`: as chamadas HTTP com axios, a partir da instância de `api/client.ts`. O axios dá o progresso do envio dos Anexos.
- `components/` guarda os componentes compartilhados, e `components/ui/` os do shadcn (Base UI, Tailwind 4), adicionados pelo CLI com o skill `shadcn`.
- Formulários com react-hook-form e `zodResolver`, usando os schemas de `packages/shared`.
- Celular e desktop são desenhados cada um para o seu uso. Toda tela nova começa por protótipos, que o usuário escolhe antes do código.

### Tempo (ADR 0013)

Datas do calendário (vencimento, início e fim de Garantia, validade, data de pagamento) ficam como `date`, sem fuso. Instantes ficam em UTC (`timestamptz`) e aparecem no fuso de quem vê. O "hoje" das regras usa o fuso da Casa.

### Testes

- Vitest, com TDD pelo skill `tdd`.
- API: unitários nos casos de uso com os adaptadores em memória; integração das rotas contra um Postgres real no Testcontainers; a suíte de contrato nos repositórios.
- Web: Testing Library com MSW, tela por tela pela rota.
- Cada teste fica ao lado do arquivo que testa (`cadastrar-bem.ts` e `cadastrar-bem.test.ts`).
- O título começa com "deve" e diz o comportamento esperado, como `test("deve recusar Garantia que termina antes de começar")`. O `describe` nomeia a rota, a tela ou o caso de uso.

### Desenvolvimento e entrega

- `pnpm dev` sobe a API com `node --watch` e o Vite com proxy de `/api`. O Postgres e o Mailpit de desenvolvimento sobem por `docker compose`, em portas que não colidem com o Coolify da mesma máquina.
- Uma branch por ticket, com PR para a `main`. O GitHub Actions roda lint, typecheck e testes, e o merge acontece com o CI verde.
- A instância de uso roda no Coolify da rede de casa, com deploy manual depois do merge (ADR 0004).

## Commits

- Conventional Commits em português, com a descrição no presente: `feat: cadastra ...`, `fix: corrige ...`, `docs: registra ...`, `chore: instala ...`.
- O commitlint valida a mensagem no hook `commit-msg` do husky.

## Skills

Todos os skills do projeto ficam em `.claude/skills/`, e os agentes deles em `.claude/agents/`, versionados no repositório. Nenhum depende de instalação global: o plugin `mattpocock-skills` fica desativado neste projeto em `.claude/settings.json`, para os skills não aparecerem duplicados.

- **mattpocock/skills** e **shadcn**: instalados com o skills.sh (`npx skills add <origem> -a claude-code --copy`) e travados no `skills-lock.json`. Para atualizar, `npx skills update -p`.
- **ver-no-app**: nosso, escrito aqui. Os scripts dele ficam em `scripts/app-descartavel/`.
- **impeccable** (design das telas): instalado com `npx impeccable install --providers=claude --scope=project`. Para atualizar, `npx impeccable update`. O motor do detector é um binário por máquina, fora do git, em `.claude/skills/impeccable/scripts/bin/`; sem ele, o launcher baixa o motor em `~/.impeccable`. O hook de design fica no `.claude/settings.local.json` de cada máquina: num clone novo, rode `/impeccable hooks on`.

## Agent skills

### Issue tracker

Issues e specs ficam no GitHub Issues do repositório público `GabriPires/gaveta`, pelo CLI `gh`. Tudo o que um skill publica lá segue as regras de "Repositório público" acima. Veja `docs/agents/issue-tracker.md`.

### Triage labels

Vocabulário padrão: `needs-triage`, `needs-info`, `ready-for-agent`, `ready-for-human`, `wontfix`. Veja `docs/agents/triage-labels.md`.

### Domain docs

Single-context: um `GLOSSARY.md` e `docs/adr/` na raiz, compartilhados pela API e pelo web. Veja `docs/agents/domain.md`.
