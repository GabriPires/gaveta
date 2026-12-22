# Padrões para a revisão

Os julgamentos que nenhuma ferramenta faz por nós. O que dá para conferir por máquina fica no Biome, no `scripts/conferir-testes.ts` ou nos testes. Os padrões de cada camada estão no `CLAUDE.md`; as decisões, em `docs/adr/`; o desenho, no `DESIGN.md`.

## Tudo ou nada

Uma operação que muda mais de uma Casa, ou uma Casa e o Usuário, é um método do repositório numa transação só: trava, confere e então muda. Um caso de uso que encadeia escritas deixa a primeira feita quando a segunda é recusada.

Na revisão, pergunte o que já mudou se o passo seguinte falhar ou se outra pessoa agir no meio. O teste da recusa confere que nada mudou, e o da concorrência usa o `esperarTrava` (`apps/api/src/test/test-database.ts`).

## A ordem das travas

Quem trava mais de uma linha segue a mesma ordem: o Usuário, a Casa, os registros da Casa. Em ordens diferentes, dois pedidos esperam um pelo outro, e o Postgres derruba um deles (`40P01`).

Inserir ou apagar também trava: a linha nova segura a Casa que ela referencia, e apagar a Casa alcança todos os registros dela.

## Quem está sem Casa

Uma ação do Usuário sobre o próprio acesso tem um caminho para quem não está em nenhuma Casa: a pessoa que saiu, foi removida ou excluiu a única que tinha. As Preferências ficam dentro de uma Casa, então não bastam.
