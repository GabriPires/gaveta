# Gaveta

Aplicação web para reunir documentos, contas, notas fiscais, garantias e afins num só lugar, com acesso compartilhado entre as pessoas de uma mesma casa.

## Repositório público

Este repositório é público, e as issues e os PRs também. Nada que identifique pessoas reais entra em arquivos, commits, issues ou PRs: nomes, e-mails, telefones, endereços, números de documentos, valores reais, nem decisões explicadas por contexto pessoal. Decisões se justificam pelo produto e pela técnica.

- Dados de exemplo, seeds e fixtures de teste são sempre fictícios. Nunca use um documento, conta ou nota fiscal real como fixture.
- Segredos ficam no `.env`, fora do git. Só o `.env.example` é versionado, com valores de exemplo.
- Os commits saem com o e-mail noreply do GitHub. Num clone novo, configure `git config user.email` com ele antes do primeiro commit.

## Monorepo

- pnpm workspaces: aplicações em `apps/*` e pacotes compartilhados em `packages/*`.
- Node 26 (`.nvmrc`) e pnpm 12 (`packageManager` no `package.json`). O `engineStrict` barra a instalação com outra versão do Node.
- `apps/api` (Node, Fastify e TypeScript) e `apps/web` (React, Vite e shadcn/ui) ainda não existem. Elas nascem de specs e tickets feitos com os skills do mattpocock (`/grill-with-docs`, `/to-spec`, `/to-tickets`, `/implement`), e não de um scaffold avulso.
- Escopos, estrutura de pastas e padrões de código (lint, formatação, testes) são decididos nesses specs. Cada decisão difícil de reverter vira um ADR em `docs/adr/`.

## Commits

- Conventional Commits em português, com a descrição no presente: `feat: cadastra ...`, `fix: corrige ...`, `docs: registra ...`, `chore: instala ...`.
- O commitlint valida a mensagem no hook `commit-msg` do husky.

## Skills

Todos os skills do projeto ficam em `.claude/skills/`, e os agentes deles em `.claude/agents/`, versionados no repositório. Nenhum depende de instalação global: o plugin `mattpocock-skills` fica desativado neste projeto em `.claude/settings.json`, para os skills não aparecerem duplicados.

- **mattpocock/skills** e **shadcn**: instalados com o skills.sh (`npx skills add <origem> -a claude-code --copy`) e travados no `skills-lock.json`. Para atualizar, `npx skills update -p`.
- **impeccable** (design das telas): instalado com `npx impeccable install --providers=claude --scope=project`. Para atualizar, `npx impeccable update`. O motor do detector é um binário por máquina, fora do git, em `.claude/skills/impeccable/scripts/bin/`; sem ele, o launcher baixa o motor em `~/.impeccable`. O hook de design fica no `.claude/settings.local.json` de cada máquina: num clone novo, rode `/impeccable hooks on`.

## Agent skills

### Issue tracker

Issues e specs ficam no GitHub Issues do repositório público `GabriPires/gaveta`, pelo CLI `gh`. Tudo o que um skill publica lá segue as regras de "Repositório público" acima. Veja `docs/agents/issue-tracker.md`.

### Triage labels

Vocabulário padrão: `needs-triage`, `needs-info`, `ready-for-agent`, `ready-for-human`, `wontfix`. Veja `docs/agents/triage-labels.md`.

### Domain docs

Single-context: um `GLOSSARY.md` e `docs/adr/` na raiz, compartilhados pela API e pelo web. Veja `docs/agents/domain.md`.
