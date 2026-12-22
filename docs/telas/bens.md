# Bens

Variante C do ticket #10, "Gavetas por Cômodo". Rota: `/casas/$casaId/bens`.

- Os Cômodos são o caminho até os Bens.
- No desktop, três colunas. Os Cômodos (14rem), com Todos os Bens em cima, Sem Cômodo embaixo quando há Bens sem Cômodo, quantos Bens cada um guarda e o "Novo Cômodo" tracejado no pé. Os Bens do Cômodo aberto: o nome do Cômodo em display; em meta, quantos Bens e a autoria do Cômodo ("Criado por… em…"); "Novo Bem em Cozinha" e o menu ⋯ com Renomear, ali mesmo, e Remover, que confirma. E o painel de 23rem com o Bem ou o formulário.
- O Bem mostra o nome em headline, a autoria como meta embaixo dele ("Cadastrado por… em…", "Alterado por… em…", no relógio de quem vê) e a identificação como lista de detalhe (Cômodo, Marca, Modelo, Série com o botão de copiar, Valor). Quando ele veio de uma Compra, a loja e a data dela vêm embaixo, com "Abrir Compra".
- No celular, a primeira tela são os Cômodos como gavetas, com os primeiros Bens de cada uma em meta; tocar abre os Bens daquele Cômodo, e o Bem e o formulário abrem como telas próprias.
- No endereço: `?comodo=`, `?bem=`, `?novo=true`, `?editar=true`.
- A busca, a alternância Todos/Acabando/Vencida e o "coberto até" entram com as Garantias.
