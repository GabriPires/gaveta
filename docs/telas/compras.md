# Compras

Variante A do ticket #11, "Folha inteira", com o formulário da variante C, o cupom, no celular. Rotas: `/casas/$casaId/compras/nova` e `/casas/$casaId/compras/$compraId`.

- As Compras não têm seção própria nem lista: a Nova Compra abre pela lateral e pelo Registrar do celular, e uma Compra abre pelo Bem ("Abrir Compra"). Nessas telas, a seção ativa é a dos Bens.
- **O formulário** é o mesmo para cadastrar e editar (`?editar=true`). A data começa no "hoje" da Casa, e as Parcelas só aparecem quando a forma não é à vista, com o valor de cada uma embaixo. Aberto dentro de um Cômodo (`?comodo=`), cada Bem novo já vem com ele.
- **No desktop**, os dados da Compra em cima, com Cancelar e Salvar ao lado do título, e os Bens numa tabela que se preenche linha a linha, com a soma no pé.
- **No celular**, um cupom: a loja e a data, uma linha por Bem com o nome e o valor, e o valor total depois do fio duplo. O Cômodo, a marca, o modelo e a série ficam recolhidos na linha do Bem, que mostra em meta o que já foi preenchido e abre sozinha quando há algo a corrigir.
- Enter num campo do Bem vai para o próximo Bem, e no último acrescenta outro. Não salva a Compra.
- A soma dos Bens não precisa bater com o valor total: a tela só mostra os dois.
- Tirar um Bem que já era da Compra o exclui da Casa ao salvar, e o formulário diz isso antes. O único Bem não sai: quem sai é a Compra.
- **Quando outro Membro mexe na Compra com o formulário aberto**, salvar manda só os Bens que a pessoa mudou, e o que o outro fez nos demais fica. Se ele excluiu um Bem que a pessoa mudou, a lista se atualiza, diz qual saiu e espera ela salvar de novo. Se com isso não sobraria Bem nenhum, os que ela tinha tirado voltam para a lista.
- **A Compra aberta** mostra a loja em display, a data e a autoria em meta, os Bens com o valor total no pé e, ao lado, como foi paga. Cada Bem abre na gaveta do Cômodo dele.
- **Excluir** confirma ali mesmo, com a lista dos Bens que saem da Casa junto. Se outro Membro mudou os Bens nesse meio-tempo, a lista se atualiza e a pessoa confirma de novo.
- O XML da nota, os Anexos e as Garantias entram com os tickets deles.
