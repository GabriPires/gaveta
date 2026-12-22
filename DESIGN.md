---
name: Gaveta
description: Os papéis da Casa num só lugar, com um carimbo datado em cada prazo e em cada coisa resolvida.
colors:
  papel-oficio: "oklch(0.982 0.002 250)"
  folha: "oklch(1 0 0)"
  tinta-azul-preta: "oklch(0.23 0.025 270)"
  tinta-apagada: "oklch(0.48 0.02 265)"
  papel-sombreado: "oklch(0.958 0.005 265)"
  papel-secundario: "oklch(0.95 0.008 270)"
  fio: "oklch(0.885 0.01 265)"
  fio-de-campo: "oklch(0.84 0.012 265)"
  violeta-almofada: "oklch(0.44 0.17 282)"
  violeta-sobre: "oklch(0.985 0.006 282)"
  violeta-lavado: "oklch(0.95 0.025 282)"
  violeta-escuro: "oklch(0.36 0.15 282)"
  violeta-foco: "oklch(0.55 0.15 282)"
  tinta-violeta: "oklch(0.44 0.17 282)"
  tinta-ocre: "oklch(0.53 0.12 62)"
  tinta-vermelha: "oklch(0.52 0.19 27)"
  tinta-cinza: "oklch(0.52 0.015 265)"
  papel-pardo: "oklch(0.75 0.072 72)"
  papel-pardo-dobra: "oklch(0.68 0.08 70)"
  papel-pardo-vinco: "oklch(0.66 0.07 70)"
  tinta-do-pardo: "oklch(0.24 0.035 60)"
  pardo-apagado: "oklch(0.36 0.045 62)"
typography:
  display:
    fontFamily: "Archivo Variable, sans-serif"
    fontSize: "2rem"
    fontWeight: 720
    lineHeight: 1.25
  headline:
    fontFamily: "Archivo Variable, sans-serif"
    fontSize: "1.5rem"
    fontWeight: 720
    lineHeight: 1.25
  title:
    fontFamily: "Archivo Variable, sans-serif"
    fontSize: "1.05rem"
    fontWeight: 680
  body:
    fontFamily: "Archivo Variable, sans-serif"
    fontSize: "1rem"
    fontWeight: 400
    lineHeight: 1.5
    fontFeature: "tnum"
  body-forte:
    fontFamily: "Archivo Variable, sans-serif"
    fontSize: "1rem"
    fontWeight: 620
    fontFeature: "tnum"
  label:
    fontFamily: "Archivo Variable, sans-serif"
    fontSize: "0.8rem"
    fontWeight: 560
  meta:
    fontFamily: "Archivo Variable, sans-serif"
    fontSize: "0.85rem"
    fontWeight: 400
  data-dia:
    fontFamily: "Archivo Variable, sans-serif"
    fontSize: "1.45rem"
    fontWeight: 760
    lineHeight: 1
    fontVariation: "'wdth' 75"
  data-mes:
    fontFamily: "Archivo Variable, sans-serif"
    fontSize: "0.72rem"
    fontWeight: 650
    lineHeight: 1
    letterSpacing: "0.06em"
  carimbo:
    fontFamily: "Archivo Variable, sans-serif"
    fontSize: "1rem"
    fontWeight: 760
    lineHeight: 1.05
    letterSpacing: "0.05em"
    fontVariation: "'wdth' 72"
  carimbo-pequeno:
    fontFamily: "Archivo Variable, sans-serif"
    fontSize: "0.86rem"
    fontWeight: 760
    lineHeight: 1.05
    letterSpacing: "0.05em"
    fontVariation: "'wdth' 72"
  marca:
    fontFamily: "Archivo Variable, sans-serif"
    fontSize: "1.35rem"
    fontWeight: 800
    letterSpacing: "0.12em"
    fontVariation: "'wdth' 75"
rounded:
  sm: "0.15rem"
  md: "0.2rem"
  lg: "0.25rem"
  carimbo: "3px"
spacing:
  linha-celular: "0.875rem 1rem"
  celula: "0.625rem 1rem"
  margem-celular: "1rem"
  margem-desktop: "2.5rem"
  secao: "2rem"
  alvo-de-toque: "2.75rem"
components:
  button-primary:
    backgroundColor: "{colors.violeta-almofada}"
    textColor: "{colors.violeta-sobre}"
    rounded: "{rounded.lg}"
    height: "2.5rem"
    padding: "0 1rem"
  button-outline:
    backgroundColor: "{colors.papel-oficio}"
    textColor: "{colors.tinta-azul-preta}"
    rounded: "{rounded.lg}"
    height: "2.5rem"
    padding: "0 1rem"
  input:
    backgroundColor: "{colors.folha}"
    textColor: "{colors.tinta-azul-preta}"
    rounded: "{rounded.lg}"
    height: "2.5rem"
    padding: "0.25rem 0.625rem"
  linha-selecionada:
    backgroundColor: "{colors.violeta-lavado}"
  lateral:
    backgroundColor: "{colors.papel-pardo}"
    textColor: "{colors.tinta-do-pardo}"
    width: "15rem"
  lateral-ativo:
    backgroundColor: "{colors.papel-oficio}"
    textColor: "{colors.tinta-azul-preta}"
    rounded: "{rounded.md}"
    height: "2.5rem"
  painel-do-registro:
    backgroundColor: "{colors.folha}"
    width: "23rem"
    padding: "2rem 1.5rem"
  carimbo:
    textColor: "{colors.tinta-violeta}"
    typography: "{typography.carimbo}"
    rounded: "{rounded.carimbo}"
    padding: "0.3em 0.6em 0.25em"
  carimbo-pequeno:
    textColor: "{colors.tinta-violeta}"
    typography: "{typography.carimbo-pequeno}"
    rounded: "{rounded.carimbo}"
    padding: "0.22em 0.5em 0.18em"
  dia:
    textColor: "{colors.tinta-azul-preta}"
    typography: "{typography.data-dia}"
    width: "2.5rem"
  registrar-celular:
    backgroundColor: "{colors.violeta-almofada}"
    textColor: "{colors.violeta-sobre}"
    rounded: "{rounded.md}"
---

# Design System: Gaveta

## Overview

**Creative North Star: "O Carimbo e o Envelope Pardo"**

O Gaveta é uma mesa de papéis da casa. A casca (a lateral no desktop, o cabeçalho no celular) é papel pardo de envelope; a área de trabalho é papel ofício quase branco; o texto é tinta azul-preta. Sobre esse papel, cada prazo e cada coisa resolvida ganha um carimbo datado de tinta, em caixa alta condensada, com dupla moldura e falhas de tinta, e quando há, com quem fez. O carimbo é o único gesto expressivo do sistema. Todo o resto é ferramenta de trabalho em modo Operate: navegação, formulários, tabelas e controles do shadcn (Base UI, Tailwind 4), densos e sem enfeite.

O mundo empresta quatro coisas: a fonte (Archivo com eixo de largura, normal no texto e condensada nas datas e no carimbo), a paleta de papéis e tintas, a densidade de livro-caixa e o carimbo. Ele não empresta layout: o desenho das telas segue a lógica de lista e detalhe, e celular e desktop são desenhados cada um para o seu uso, não um esticado do outro.

O sistema recusa o painel de SaaS com cartões de número e selos coloridos arredondados, o visual de app de banco e o de brinquedo. A outra direção considerada no ticket #4, Etiqueta (a régua da etiqueta de eficiência energética), não foi escolhida e não entra neste sistema.

**Key Characteristics:**
- Papel pardo na casca, papel ofício no trabalho, tinta azul-preta no texto.
- Um carimbo de tinta com sentido fixo por cor, que só aparece onde diz algo que a data sozinha não diz.
- A data do prazo é o maior texto da linha, em numerais condensados.
- Raios pequenos (4 px), fios finos, números tabulares, nenhuma sombra.
- Controles padrão do shadcn; o violeta da almofada é a ação primária.

## Colors

Uma paleta de papéis e tintas: neutros frios de papel ofício, um pardo quente de envelope e quatro tintas de carimbo, cada uma com um sentido que não muda.

### Primary
- **Violeta Almofada** (`violeta-almofada`, o `--primary` do tema): a tinta da almofada de carimbo. Ação primária (Marcar como paga, Nova Compra, Salvar Compra, a célula Registrar do celular), links de ação ("Todas as Contas de dezembro", "Abrir Compra") e a seção ativa da barra inferior. No tema, o `--primary` aponta para a `--tinta-violeta`, de propósito: a ação e o registro de que ela aconteceu falam a mesma cor.
- **Violeta Lavado** (`violeta-lavado`, `--accent`): fundo da linha selecionada numa tabela ou lista e do botão pressionado num grupo de alternância.
- **Violeta Escuro** (`violeta-escuro`, `--accent-foreground`): texto sobre o violeta lavado.
- **Violeta de Foco** (`violeta-foco`, `--ring`): anel de foco dos controles, a 50% de opacidade e 3 px.

### Secondary
- **Papel Pardo** (`papel-pardo`, `--sidebar`): a casca. Lateral de 15 rem no desktop e cabeçalho fixo no celular. Nunca aparece na área de trabalho.
- **Dobra do Pardo** (`papel-pardo-dobra`, `--sidebar-accent`): hover dos itens de navegação na lateral e do botão de contorno sobre o pardo.
- **Vinco do Pardo** (`papel-pardo-vinco`, `--sidebar-border`): fios sobre o pardo.
- **Tinta do Pardo** (`tinta-do-pardo`, `--sidebar-foreground`): texto e ícones sobre o pardo; também o fundo do avatar da inicial do Membro.
- **Pardo Apagado** (`pardo-apagado`, `--sidebar-ring`): anel de foco sobre o pardo. Ícones secundários sobre o pardo (Preferências) usam a tinta do pardo a 70%.

### Tertiary: as tintas do carimbo
- **Tinta Violeta** (`tinta-violeta`): em dia, pago, coberto. "Pago", "Coberto até", "Confere", o datador de hoje e o Convite que vale ("Vale até") ou foi aceito.
- **Tinta Ocre** (`tinta-ocre`): vence logo ou a Garantia está acabando. "Vence hoje", "Em N dias", "Acaba em".
- **Tinta Vermelha** (`tinta-vermelha`): passou do prazo. "Atrasada", "Vencida", o Convite que "Expirou". O `--destructive` do tema aponta para ela.
- **Tinta Cinza** (`tinta-cinza`): sem prazo. "Sem garantia", o Convite "Cancelado".

### Neutral
- **Papel Ofício** (`papel-oficio`, `--background`): o fundo da área de trabalho e a aba ativa que salta da lateral.
- **Folha** (`folha`, `--card`): tabelas, listas, painel do registro à direita e campos. Um tom mais branco que o papel ofício, para a folha se separar da mesa sem sombra.
- **Tinta Azul-Preta** (`tinta-azul-preta`, `--foreground`): todo o texto principal.
- **Tinta Apagada** (`tinta-apagada`, `--muted-foreground`): meta embaixo dos títulos, cabeçalhos de tabela, mês do `Dia`, linhas de Contas já pagas na tabela do desktop.
- **Papel Sombreado** (`papel-sombreado`, `--muted`): hover de linha e caixas de aviso (a Garantia legal no Bem).
- **Papel Secundário** (`papel-secundario`, `--secondary`): botão secundário do shadcn.
- **Fio** (`fio`, `--border`): fios de tabela, divisórias de lista, contorno das folhas (`ring-1`).
- **Fio de Campo** (`fio-de-campo`, `--input`): contorno dos campos e o tracejado das áreas de anexar.

### Modo escuro
O tema já define todos os tokens em `.dark` (mesa azul-preta, pardo queimado na casca, tintas clareadas para manter o contraste), e o carimbo troca o `multiply` por `normal` no escuro. Nenhuma tela foi desenhada no escuro ainda: a primeira tela que oferecer o modo escuro confere o carimbo sobre esse fundo antes de dar o modo por pronto.

### Gráficos
A versão 1 não tem gráficos. Se aparecerem, as cores `--chart-*` do shadcn usam tinta azul-preta, pardo e ardósia, nunca as tintas do carimbo.

### Named Rules
**The Tinta de Sentido Fixo Rule.** Cada tinta tem um sentido e só um: violeta é em dia, pago ou coberto; ocre é vence logo ou acabando; vermelha é atrasada ou vencida; cinza é sem garantia. Nenhuma tinta vira decoração, categoria ou marca de seção.

**The Pardo Só na Casca Rule.** O papel pardo é a casca do app (lateral e cabeçalho do celular). A área de trabalho é sempre papel ofício e folha.

## Typography

**Fonte única:** Archivo Variable (fontsource, auto-hospedada, com o eixo `wdth`), com `sans-serif` de reserva.

**Character:** uma grotesca de trabalho, larga o bastante para ler bem a 100% e condensada a 72–75% onde o mundo pede tinta de carimbo e datador: no carimbo, nos numerais das datas e na marca. Todos os números são tabulares (`font-variant-numeric: tabular-nums` no `html`), para valores e datas alinharem em coluna.

### Hierarchy
Os tamanhos estão no tema como utilitários do Tailwind, com altura de linha e peso: `text-display`, `text-headline`, `text-title`, `text-label`, `text-meta` e `text-date` (este com `font-stretch-condensed`).

- **Display** (720, 2rem no desktop e 1.75rem no celular, altura 1.25): o título da tela (Pendências, Contas, Nova Compra). O título de um Bem vai a 1.9rem no desktop e 1.6rem no celular, com `text-balance`.
- **Headline** (720, 1.5rem, altura 1.25): o título do painel do registro à direita ("Internet · novembro") e o título da lista de Bens.
- **Title** (680, 1.05rem): o título de seção dentro da tela (Contas, Garantias acabando, Anexos). O título "Marcar como paga" de um formulário usa 680 no tamanho do corpo.
- **Body** (400, 1rem): texto corrido e valores. O nome do registro numa linha sobe para 620 (`body-forte`); o total de um livro-caixa e o valor do registro aberto sobem para 700.
- **Meta** (400, 0.85–0.9rem, tinta apagada): o que descreve o registro, sempre embaixo do nome ou do título: Cômodo, mês de referência, origem, autoria.
- **Label** (560, 0.8rem, tinta apagada): cabeçalhos de coluna das tabelas. Rótulos de campo seguem o `FieldLabel` do shadcn.
- **Data (`Dia`)** (760, 1.45rem, largura 75%, altura 1): o dia do prazo. Embaixo, o mês em 650, 0.72rem, caixa alta, 0.06em de espaçamento, tinta apagada; o ano entra junto do mês quando o prazo pode estar longe (fim de Garantia).
- **Carimbo** (760, largura 72%, caixa alta, 0.05em, altura 1.05): ver Components. A segunda linha do carimbo sai a 0.84em e peso 660.
- **Marca** (800, 1.35rem, largura 75%, caixa alta, 0.12em): o nome "Gaveta" no topo da lateral. Só ali.

### Named Rules
**The Prazo é o Maior Texto Rule.** Numa linha de Conta ou de Garantia, a data do prazo (o vencimento, o "coberto até") é o maior texto da linha, em numerais condensados, e fica à esquerda. O nome do registro vem depois, em 620, e o valor não compete com a data.

**The Meta Embaixo Rule.** O que descreve um título vai embaixo dele, em tinta apagada. Nada de rótulo pequeno em caixa alta acima do título.

## Layout

**Pontos de quebra.** O celular vai até 64rem (o `lg` do Tailwind); a partir dele, o desktop. As duas versões são desenhadas separadas, não uma esticada da outra.

**Celular.**
- Cabeçalho pardo fixo, 3.5rem de altura: o seletor de Casa (nome em 650 com o ícone de abrir) à esquerda e o datador de hoje (carimbo violeta pequeno, "03 DEZ 2026") à direita. Em telas de detalhe ou de cadastro, o cabeçalho troca para voltar ou cancelar, o título e uma ação, com alvos de 2.75rem: a tela põe o dela com `CabecalhoDoCelular` (em `components/celular.tsx`, com o `rodapeDoCelular` da ação principal), que esconde o seletor e o datador. Uma seção sem lugar na barra inferior, como a Casa, abre pelo menu do seletor de Casa e troca o cabeçalho para voltar ao Painel; os Convites, que se abrem pela Casa, voltam para ela.
- Listas de borda a borda: folha com fio em cima e embaixo, linhas altas (0.875rem por 1rem de respiro) separadas por fio. Em cada linha: o `Dia` à esquerda, nome e meta no meio, o carimbo (e o valor, em Contas) à direita.
- A primeira Pendência que pede ação já traz a ação na linha: "Marcar como paga" em violeta, logo abaixo da linha da Conta atrasada, sem abrir outra tela.
- Barra inferior fixa de cinco células em folha com fio no topo: Painel, Bens, **Registrar** ao centro, Contas, Buscar. As seções têm ícone de 1.25rem sobre o nome em 0.75rem; a ativa fica violeta. Registrar é uma célula violeta com rótulo, cantos de 0.2rem e margem por dentro da barra, não um botão redondo flutuante. Telas de cadastro escondem a barra e fixam no rodapé um único botão de salvar de largura cheia: a barra some sozinha quando a tela usa o `rodapeDoCelular`. A barra chegou com os Bens (ticket #10) com três células, Painel, Bens e Registrar (`BarraDoCelular`, em `modules/casas/components/barra-do-celular.tsx`); Contas e Buscar entram com as suas telas, e Registrar vai para o centro. Por enquanto, Registrar abre o cadastro de um Bem, já no Cômodo aberto.
- Margem lateral de 1rem; 1.75rem entre seções.

**Desktop.**
- Lateral parda de 15rem, fixa na altura da tela: marca, seletor de Casa, navegação (itens de 2.5rem; a Casa fica ativa também nos Convites, que se abrem por ela), Nova Compra (violeta) e Nova Conta (contorno), e o Membro com Preferências no pé (o ícone da engrenagem, entre o nome e Sair, que salta para o papel quando as Preferências estão abertas). O item ativo salta da lateral para o papel: fundo papel ofício, cantos arredondados só à esquerda, e avança 0.75rem por cima da borda da área de trabalho.
- Telas de lista: o conteúdo em tabelas e, à direita, um painel de 23rem em folha com fio à esquerda e fixo na altura da tela, com o registro escolhido e o formulário da ação ("Marcar como paga"). A linha escolhida na tabela fica em violeta lavado. Os Convites (a variante B do ticket #8, "Lista e painel") seguem esse desenho: o prazo de cada Convite como `Dia` à esquerda, e o painel com o Convite escolhido (Reenviar o link, Cancelar o Convite) ou o formulário de convidar. No celular, o Convite e o formulário abrem como telas próprias, e a ação principal fica fixa no pé, de largura cheia. O registro escolhido e o formulário aberto ficam no endereço (`?convite=`, `?convidar=true`), para o voltar do navegador funcionar.
- Preferências (a variante A do ticket #6): a tela do Usuário dentro da casca da Casa aberta, com o nome e o e-mail como meta embaixo do título. Cada assunto é uma seção separada por fio, com o título e o que ele faz numa coluna de 16rem à esquerda e o formulário (até 26rem) à direita; no celular, uma coluna só, com o botão de largura cheia no fluxo de cada seção, porque a tela tem mais de uma ação. A seção é o componente `Secao` (em `components/secao.tsx`). A primeira é a Senha, e a última é Excluir o acesso (a conferência da variante C do ticket #9): um botão de contorno abre, no lugar, a lista das Casas com o que acontece com cada uma. A Casa em que a pessoa está sozinha tem uma caixa para marcar (“Excluir também Sítio”), a que ficaria sem Administrador leva aos Membros dela, e a senha e o botão vermelho vêm embaixo; o botão só libera com tudo resolvido. Quem não está em nenhuma Casa não chega às Preferências, então a mesma exclusão aparece embaixo de “Crie a sua Casa”. Os Lembretes entram depois.
- Casa (a variante A do ticket #9, "Tudo numa folha"): a administração da Casa, no mesmo desenho das Preferências, com o nome da Casa em display e quantos Membros ela tem em meta. As seções são Membros (a lista vai a 44rem: a inicial, o nome, o e-mail e o papel de cada um, com o menu ⋯ que promove, rebaixa e remove; embaixo, os Convites que esperam resposta, com um círculo tracejado no lugar da inicial, e “Convidar”), Nome e fuso, Sair da Casa e Excluir a Casa. As confirmações abrem ali mesmo, em papel sombreado; excluir pede o nome da Casa digitado. O fuso é um select com o Brasil primeiro, pela cidade, e os outros por região, com a hora de agora e o identificador IANA embaixo. O último Administrador não tem menu sobre si mesmo e, em Sair, lê o que precisa fazer antes. Um Membro vê só Membros e Sair da Casa.
- Bens (a variante C do ticket #10, "Gavetas por Cômodo"): os Cômodos são o caminho até os Bens. No desktop, três colunas: os Cômodos (14rem, com Todos os Bens em cima, Sem Cômodo embaixo quando há Bens sem Cômodo, quantos Bens cada um guarda e o "Novo Cômodo" tracejado no pé), os Bens do Cômodo aberto (o nome do Cômodo em display; em meta, quantos Bens e a autoria do Cômodo, "Criado por… em…"; "Novo Bem em Cozinha" e o menu ⋯ com Renomear, ali mesmo, e Remover, que confirma) e o painel de 23rem com o Bem ou o formulário. O Bem mostra o nome em headline, a autoria como meta embaixo dele ("Cadastrado por… em…", "Alterado por… em…", no relógio de quem vê) e a identificação como lista de detalhe (Cômodo, Marca, Modelo, Série com o botão de copiar, Valor). No celular, a primeira tela são os Cômodos como gavetas, com os primeiros Bens de cada uma em meta; tocar abre os Bens daquele Cômodo, e o Bem e o formulário abrem como telas próprias. A gaveta, o Bem e o formulário ficam no endereço (`?comodo=`, `?bem=`, `?novo=true`, `?editar=true`). A busca, a alternância Todos/Acabando/Vencida e o "coberto até" entram com as Garantias.
- Margem da área de trabalho de 2.5rem (2rem em telas de duas colunas), 2rem entre seções, 0.75rem entre o título de seção e o conteúdo.

**Fora de uma Casa.** Entrar, cadastro, confirmação do e-mail, recuperação da senha e criar Casa seguem o "Envelope aberto" (`EnvelopeAberto`, em `apps/web/src/components/envelope-aberto.tsx`), escolhido entre três variantes prototipadas no ticket #5. No desktop, o papel pardo ocupa a metade esquerda da tela (`minmax(22rem, 5fr)` contra `7fr`), com a marca no topo, uma frase sobre o Gaveta em headline e o datador no pé; o formulário fica no papel ofício, numa coluna de 24rem centrada. No celular, o pardo vira o cabeçalho de 3.5rem do app, com a marca e o datador, e o formulário vem embaixo, com o botão de largura cheia no fluxo. O título da tela é display; campos e botão principal com 2.5rem; o link para a outra tela ("Criar acesso", "Entrar") fica embaixo do botão, em meta. "Esqueci a senha" (a variante A do ticket #6, "Telas próprias") fica ao lado do rótulo da senha, na entrada, e cada passo da recuperação é uma tela do envelope: o pedido do link, "Confira o seu e-mail", a nova senha (digitada duas vezes) e "Tudo certo", com o carimbo grande. Criar Casa pede só o nome: o título é "Crie a sua Casa" para quem ainda não tem nenhuma, com "Sair" no pé, e "Nova Casa" para as seguintes, com "Voltar para" a última Casa usada.

**O link do Convite** (a variante B do ticket #8, "A carta no pardo") usa o mesmo envelope, com a `carta` no lugar da frase sobre o Gaveta: quem convidou e a Casa ("Ana Teste convidou você para a Casa “Casa da Praia” no Gaveta.", em headline no desktop e a 1.2rem no celular), uma frase sobre a Casa (só no desktop) e o carimbo do Convite. No celular, o cabeçalho pardo cresce para levar a carta. O papel ofício fica só com o que falta para aceitar: criar o acesso, entrar, aceitar com a sessão aberta ou sair da sessão de outro e-mail; o e-mail do Convite aparece fixo, só para leitura. O Convite que não vale mais troca o formulário pelo motivo e pelo que fazer.

**Totais.** Totais ficam no pé da lista, como num livro-caixa: no desktop, um rodapé da tabela com fio duplo de 2px em tinta a 25%, rótulo em tinta apagada e valor em 700 alinhado à coluna; no celular, a última linha da lista ("Total a pagar"). Nunca em cartões de número no topo da tela.

## Elevation & Depth

O sistema é plano. Não há sombras próprias. A profundidade vem do papel: a folha branca (`folha`) sobre o papel ofício, contornada por um fio de 1px; o pardo da casca ao lado do papel; e a tinta do carimbo, que se mistura ao papel por `multiply` em vez de flutuar sobre ele. Os únicos traços de sombra são os que os componentes do shadcn trazem por padrão (a aba ativa do `Tabs` e os menus suspensos, como o do seletor de Casa).

### Named Rules
**The Papel Sobre Papel Rule.** Uma superfície se separa da outra pelo tom do papel e por um fio, nunca por sombra. Se precisar de mais destaque, o caminho é o fio ou o violeta lavado, não uma elevação.

## Shapes

Raios pequenos e cantos quase retos, como papel cortado. O tema parte de `--radius: 0.25rem` (4px); botões e campos usam esse raio, folhas e tabelas usam 0.2rem, e o carimbo usa 3px. Fios finos de 1px separam tudo; o fio duplo aparece em dois lugares, a moldura do carimbo e o rodapé de totais. Áreas de anexar usam contorno tracejado no fio de campo. O único círculo é o do Membro: o avatar com a inicial, na lateral e na lista de Membros da Casa, e o contorno tracejado no lugar dela enquanto o Convite espera resposta.

## Components

### Buttons
Controles do shadcn sem customização de forma, pesando pela cor.
- **Shape:** cantos de 4px (`rounded.lg`).
- **Primary:** violeta almofada com texto quase branco; 2.5rem de altura nas ações principais do desktop, 2.25rem nas ações de cabeçalho, altura padrão do shadcn no celular (com mínimo de 2.75rem em telas de toque). Hover a 80%.
- **Outline:** fundo papel, fio, texto em tinta; hover em papel sombreado. Na lateral parda, o contorno fica transparente com fio em tinta do pardo a 25% e hover na dobra do pardo.
- **Ghost / Link:** ghost para ações de menor peso ("Dar Baixa", setas de mês); link em violeta com sublinhado no hover para ações dentro de seções ("+ Garantia", "Abrir Compra").
- **Celular, ações de captura:** botões de contorno de 3.5rem de altura, ícone sobre o rótulo, em grade de duas ou três colunas ("Tirar foto", "Anexar", "Anotar"; "Importar XML da NF-e", "Fotografar a nota").
- **Focus:** anel de 3px no violeta de foco a 50%.

### Folhas (tabelas e listas)
- **Corner Style:** 0.2rem, `overflow-hidden`.
- **Background:** folha, contorno de 1px no fio (`ring-1`).
- **Tabelas:** cabeçalho em label (0.8rem, 560, tinta apagada) com fio embaixo; células de 0.625–0.75rem por 1rem; a coluna do `Dia` centrada com 5rem; valores alinhados à direita; a coluna Situação leva o carimbo pequeno. Linha escolhida em violeta lavado; Contas pagas em tinta apagada, com o nome ainda em tinta.
- **Listas de detalhe:** a mesma folha, com fios entre as linhas; pares rótulo e valor numa grade de 6.5rem para o rótulo, em tinta apagada.
- **Shadow Strategy:** nenhuma (ver Elevation & Depth).

### Inputs / Fields
- **Style:** fio de campo de 1px, fundo transparente sobre a folha, cantos de 4px, 2.25–2.5rem de altura no desktop. Valores em reais alinham à direita, com a moeda no rótulo ("Valor pago (R$)").
- **Focus:** borda no violeta de foco e anel de 3px a 50%.
- **Toque:** em `(pointer: coarse)`, campos, selects e área de texto vão a 16px (o navegador do celular não amplia ao focar), e botões, campos, alternâncias e a barra de abas têm no mínimo 2.75rem (`--touch-target`; num controle próprio, `min-h-touch-target`). Caixas de seleção, rádios e chaves ganham o alvo pelo rótulo, que também é clicável. A regra fica fora das camadas do CSS, para vencer o `text-sm` dos componentes do shadcn.
- **Anexar:** área de 5rem de altura com contorno tracejado no fio de campo, ícone de clipe e "Anexar foto ou PDF"; no hover, o contorno e o texto ficam violeta.
- **Alternância:** grupos de alternância de contorno, colados (sem espaço), com o pressionado em violeta lavado.

### Navigation
- **Desktop:** a lateral parda descrita em Layout. Itens de 2.5rem, ícone de 1.1rem e nome em 560 a 0.95rem; hover na dobra do pardo; o ativo salta para o papel.
- **Celular:** o cabeçalho pardo e a barra inferior com Registrar ao centro, descritos em Layout.
- **Seletor de Casa** (a variante "Menu da casca", escolhida no ticket #7): o nome da Casa aberta com o ícone de abrir, na lateral e no cabeçalho do celular, com hover na dobra do pardo. Abre um menu em folha, ancorado nele, com as Casas do Usuário em ordem alfabética (o nome em 620 e o papel, Administrador ou Membro, como meta embaixo) e o visto na aberta; depois de um fio, "Casa" (os Membros e a administração da Casa aberta, e o caminho até eles no celular), "Preferências" (o caminho até elas no celular), "Nova Casa" em violeta e "Sair". Trocar de Casa troca o endereço, e a Casa escolhida vira a última usada, onde o Gaveta abre da próxima vez.

### Carimbo (componente-assinatura)
O carimbo datado. Marca o que tem prazo e o que foi resolvido, com a data e, quando há, quem fez. É o único lugar onde o mundo aparece com força; ele vale porque é raro.

**Receita** (a utilidade `carimbo` em `apps/web/src/index.css` é a fonte; o componente React, `Carimbo` em `apps/web/src/components/carimbo.tsx`, segue esta receita e nasceu nas telas de acesso, com o datador e o "E-mail confirmado"):
- **Forma:** `inline-flex` em coluna, linhas centradas, 0.05em entre elas; respiro de 0.3em 0.6em 0.25em; **moldura dupla de 3px** na cor da tinta (`border: 3px double currentColor`) com **raio de 3px**; sem quebra de linha.
- **Letra:** Archivo a **72% de largura**, **peso 760**, **caixa alta**, **0.05em** de espaçamento, altura de linha 1.05. A primeira linha a 1em; as seguintes a 0.84em e peso 660.
- **Tinta:** a cor vem de `--carimbo-color`, que o atributo `data-tinta` (`violeta`, o padrão; `ocre`; `vermelha`; `cinza`) aponta para a tinta do tema. **`mix-blend-mode: multiply`** no claro, para a tinta se misturar ao papel; **`normal`** no escuro, onde a multiplicação apagaria a tinta.
- **Falhas de tinta**, em três camadas de máscara, para a tinta falhar mais na moldura que nas letras:
  1. um **salpico fino** em tudo: ruído fractal (`feTurbulence` com frequência 0.9, 2 oitavas) num ladrilho de 160px, repetido, na caixa da borda;
  2. **falhas agrupadas**: ruído fractal (frequência 0.11, 3 oitavas) num ladrilho de **220px**, repetido, na caixa da borda; no carimbo grande, o ladrilho sobe para **560px**, para as falhas ficarem maiores e mais raras e a moldura não virar tracejado;
  3. o **miolo quase cheio**: um preenchimento a **90% de opacidade** só na caixa interna (`padding-box`), que protege as letras: mesmo onde a tinta falha, o texto fica acima de 4.5:1 de contraste.
  As camadas 2 e 3 se somam (`add`), e o salpico **intersecta** essa união (`intersect`). Assim a moldura falha muito, as letras falham pouco, e tudo leva o salpico.
- **Cada carimbo é único:** o componente passa o id do registro (ou, sem ele, o próprio texto) por um **FNV-1a de 32 bits** (base 2166136261, primo 16777619). Do número `h`: `--carimbo-offset-x` = `h mod 220` px; `--carimbo-offset-y` = `(h >>> 8) mod 220` px; `--carimbo-rotate` = `((h >>> 16) mod 31) / 10 − 1.5` graus, ou seja, **±1.5°** em passos de 0.1°. O salpico se desloca por (y, x) e as falhas por (x, y); o carimbo gira por `--carimbo-base-rotate + --carimbo-rotate`. O mesmo registro sai sempre igual; dois registros nunca saem iguais.
- **Nomes:** os do sistema visual (o carimbo, as tintas) ficam em português, como os do domínio; a mecânica fica em inglês, como pede o ADR 0010 (`data-size`, `--carimbo-color`, `--carimbo-rotate`, `--carimbo-offset-x`).
- **Tamanhos** (`data-size`):
  - **pequeno** (`sm`), nas linhas de listas e tabelas e no datador do cabeçalho: 0.86rem, respiro de 0.22em 0.5em 0.18em;
  - **normal** (sem o atributo), no painel do registro e no canto do título do Painel ("HOJE / 03 DEZ 2026");
  - **grande** (`lg`), a resposta principal de uma tela (o "coberto até" no Bem, a cerca de 1.35rem): moldura de **5px**, respiro de 0.35em 0.75em 0.3em, inclinação de base de **−2.5°** somada ao giro do registro, e o ladrilho de falhas de 560px.

**Textos por situação** (o primeiro termo é a primeira linha; o segundo, a segunda):

| Registro | Situação | Tinta | Carimbo |
|---|---|---|---|
| Conta | atrasada | vermelha | ATRASADA / N DIAS |
| Conta | vence hoje | ocre | VENCE HOJE |
| Conta | a vencer (perto) | ocre | EM N DIAS |
| Conta | paga | violeta | PAGO / 30 NOV · MEMBRO (data curta do pagamento e quem pagou) |
| Conta | em dia | nenhuma | sem carimbo, só a data |
| Garantia do Bem | coberto | violeta | COBERTO ATÉ / 14 MAR 2027 |
| Garantia do Bem | acabando | ocre | ACABA EM / N DIAS |
| Garantia do Bem | vencida | vermelha | VENCIDA / 14 MAR 2025 |
| Garantia do Bem | sem garantia | cinza | SEM GARANTIA |
| Compra | soma dos Bens confere com o total | violeta | CONFERE |
| Hoje | datador | violeta | 03 DEZ 2026 (celular) ou HOJE / 03 DEZ 2026 (desktop) |
| E-mail | confirmado pelo link do cadastro | violeta | E-MAIL CONFIRMADO / 03 DEZ 2026 (grande, na tela de confirmação) |
| Senha | criada pelo link de "Esqueci a senha" | violeta | SENHA NOVA / 03 DEZ 2026 (grande, na tela da nova senha) |
| Senha | trocada nas Preferências | violeta | SENHA TROCADA / 03 DEZ 2026 (no lugar do formulário) |
| Convite | expirado, na lista do Administrador | vermelha | EXPIROU (pequeno; no painel, EXPIROU / 08 MAR 2026) |
| Convite | pendente, na carta do link | violeta | VALE ATÉ / 18 MAR 2026 |
| Convite | expirado, na carta do link | vermelha | EXPIROU / 18 MAR 2026 |
| Convite | cancelado, na carta do link | cinza | CANCELADO |
| Convite | aceito, na carta do link | violeta | ACEITO |

As datas do carimbo seguem o datador: dia com dois dígitos, mês em três letras maiúsculas, ano com quatro dígitos ("03 DEZ 2026"); a forma curta omite o ano ("30 NOV"). "1 dia" no singular, "N dias" no plural.

### Dia (a data do prazo)
O componente `Dia` (em `apps/web/src/components/dia.tsx`). O vencimento de uma Conta, o fim de uma Garantia e o prazo de um Convite, como o maior texto da linha: o dia em numerais condensados (1.45rem, 760, 75% de largura), e embaixo o mês em três letras minúsculas mostradas em caixa alta (0.72rem, 650, 0.06em, tinta apagada), com o ano junto quando o prazo pode estar longe. Coluna centrada de 2.5rem (3.5rem com o ano), à esquerda da linha.

Na lista de Bens do desktop, um Bem coberto não leva carimbo: mostra "coberto até" em meta (0.72rem, tinta apagada) sobre a data no formato do datador, condensada, em 720 a 1.15rem, alinhada à direita. Um Bem sem garantia mostra só "sem garantia" em meta.

### Named Rules
**The Nada Rotulado Duas Vezes Rule.** O carimbo só aparece quando diz algo que a data sozinha não diz. Contas em dia e Bens cobertos, nas listas, levam só a data; o carimbo fica para o que pede atenção (ocre, vermelha), para o que foi resolvido (PAGO, com quem e quando) e para a resposta principal de uma tela (o COBERTO ATÉ grande no Bem).

**The Carimbo Não é Selo Rule.** O carimbo é tinta em papel: moldura dupla, cantos de 3px, inclinação e falhas. Nunca vira pílula arredondada, fundo colorido sólido, badge com ícone ou etiqueta de status genérica.

## Do's and Don'ts

### Do:
- **Do** usar a tinta pelo sentido: violeta em dia, pago ou coberto; ocre vence logo ou acabando; vermelha atrasada ou vencida; cinza sem garantia.
- **Do** passar o id do registro ao carimbo, para o desenho das falhas e o giro saírem do registro e se repetirem só nele.
- **Do** pôr a data do prazo à esquerda da linha, como `Dia`, e deixá-la ser o maior texto da linha.
- **Do** colocar a meta embaixo do título, em tinta apagada.
- **Do** levar totais para o pé da lista, num rodapé com fio duplo (desktop) ou numa última linha (celular).
- **Do** manter navegação, formulários e controles no padrão do shadcn com o tema; o mundo entra pela fonte, pela paleta, pela densidade e pelo carimbo.
- **Do** desenhar celular e desktop cada um para o seu uso: no celular, linhas altas, ação inline na primeira Pendência e Registrar ao centro da barra; no desktop, lateral parda, tabela e painel do registro de 23rem.
- **Do** garantir 2.75rem de alvo e 16px nos campos em telas de toque (`--touch-target`).

### Don't:
- **Don't** pôr carimbo em Conta em dia ou em Bem coberto numa lista; a data já diz.
- **Don't** usar uma tinta de carimbo como decoração, categoria ou cor de seção.
- **Don't** pôr um rótulo pequeno em caixa alta acima de um título.
- **Don't** usar cartões de número ou métrica em destaque no topo da tela.
- **Don't** usar botão redondo flutuante; o Registrar do celular é uma célula com rótulo dentro da barra inferior.
- **Don't** usar sombra para separar superfícies; use o tom do papel e o fio.
- **Don't** levar o papel pardo para a área de trabalho, nem imitar fibra de papel com textura.
- **Don't** fixar a inclinação de um carimbo à mão; ela vem do registro (e, no grande, da base de −2.5°).

## Oportunidades em aberto

Não são defeitos; são caminhos que o mundo admite e que nenhuma tela usou ainda.
- **Datador em faixas:** o datador com dia, mês e ano em faixas separadas, como as rodas de um carimbo datador de verdade.
- **Sobreimpressão:** o carimbo PAGO cruzando o fio da linha no momento do pagamento, como tinta que passou da margem.
- **Tabelas de papel pautado:** tabelas como folha pautada (fios horizontais, sem a caixa arredondada com `ring-1`).
- **Lateral com traço de envelope:** uma costura ou a borda de uma aba na lateral parda, sem fingir fibra.
- **Modo escuro:** os tokens existem; falta desenhar uma tela nele e conferir o carimbo sobre o fundo escuro.
