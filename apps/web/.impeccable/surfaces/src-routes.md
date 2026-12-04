---
version: 1
slug: "src-routes"
primary_target: "src/routes"
related_targets: []
---

# Telas do app (apps/web/src/routes)

## Escopo e modo

As telas de trabalho do Gaveta: Painel de Pendências, Bens e detalhe do Bem, nova Compra com Bens, Contas do mês, busca, administração da Casa e preferências. Modo **Operate**: quem chega quer resolver uma coisa (ver o que pede atenção, achar a nota, marcar uma Conta como paga, registrar uma Compra) e sair.

## Quem, o quê, com quê

- Membros de uma Casa, à vontade com apps. No celular, registram na hora em que o papel aparece; no desktop, organizam com lista e detalhe lado a lado.
- A ação de cada tela: resolver a Pendência (marcar como paga, abrir o Bem), registrar (Compra, Conta, Anexo, Anotação), conferir (coberto até quando, pago por quem).
- Conteúdo de demonstração sempre fictício (repositório público).

## Direção escolhida

**Carimbo** (escolhida no ticket #4 entre Carimbo e Etiqueta, com protótipos das quatro telas em celular e desktop). O momento memorável é o carimbo datado: o que foi resolvido ou tem prazo leva um carimbo de tinta, com data e, quando há, quem fez.

## Decisões em aberto

- Modo escuro: o tema tem tokens `.dark`, mas nenhuma tela foi desenhada no escuro; a primeira tela que oferecer o modo escuro confere o carimbo sobre fundo escuro.
- O componente do carimbo (`components/carimbo.tsx`) nasceu nas telas de acesso (ticket #5), a partir da receita do DESIGN.md; o Painel o reutiliza.

## Direction contract

THESIS: Uma ferramenta de papéis da casa em que cada prazo e cada coisa resolvida ganha um carimbo datado de tinta, com quem e quando. Recusa o painel de SaaS com cartões de número e selos coloridos arredondados.

OWN-WORLD: Barra lateral (desktop) e cabeçalho (celular) em papel pardo de envelope; área de trabalho em papel ofício quase branco; texto em tinta azul-preta. Carimbo de dupla moldura em caixa alta condensada (Archivo a 72% de largura), com falhas de tinta, em três tintas de sentido fixo: violeta (em dia, pago, coberto), ocre (vence logo, acabando), vermelha (atrasada, vencida). Ação primária em violeta. Raios pequenos (4 px), fios finos, números tabulares.

STORY: Quem abre o Gaveta entende em segundos o que pede atenção e o que já foi resolvido, e por quem, e age ali mesmo: paga, anexa o comprovante, abre o Bem. Acredita que a Casa tem o quadro inteiro, sem perguntar a ninguém.

FIRST VIEWPORT: Desktop: barra lateral parda de 15 rem (marca, seletor de Casa, navegação com a seção ativa saltando para o papel, Nova Compra em violeta), Pendências em tabelas com a coluna Situação carimbada, e à direita um painel de 23 rem com a Conta escolhida e o formulário "Marcar como paga". Carimbo "HOJE 03 DEZ 2026" no canto do título. Celular: cabeçalho pardo com a Casa e o datador; listas de linhas altas com o carimbo à direita; a primeira Pendência já com "Marcar como paga"; barra inferior com Registrar ao centro.

FORM: Carimbo e envelope pardo, posição 4 de 7 na lista de candidatos fundamentados. seed:10f6abc56023c66a

FINISH: unreviewed and undocumented is unfinished; this build ends with the finish review, the verdict, DESIGN.md, and every shipping raster carrying its provenance
