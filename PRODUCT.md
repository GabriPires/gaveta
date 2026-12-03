# Product

<!-- impeccable:product-schema 1 -->

## Platform

web

## Users

Pessoas que dividem uma Casa, moradoras ou responsáveis pelo imóvel, todas à vontade com apps no dia a dia. Usam o Gaveta em dois momentos diferentes:

- **No celular**, na hora em que o papel aparece: a nota fiscal no balcão da loja, o boleto que chegou, a Conta que acabou de ser paga. Uma mão, pouco tempo, às vezes em pé.
- **No desktop**, quando sentam para organizar: cadastrar uma Compra com vários Bens, conferir as Garantias, fechar as Contas do mês, rever o que pede atenção.

## Product Purpose

Reunir num só lugar os registros que uma casa acumula espalhados (nota fiscal numa gaveta, termo de garantia em outra, boleto no e-mail, comprovante no app do banco), com o quadro inteiro visível para todos os Membros da Casa.

Sucesso: quando um Bem quebra, qualquer Membro descobre em segundos se ele ainda está na Garantia e onde está a nota. Quando uma Conta vence, todos sabem se ela já foi paga, e por quem.

## Positioning

Os registros pertencem à Casa, não a quem os cadastrou, e falam a língua da casa: Bem, Compra, Garantia, Conta, Pendência. O Painel calcula o que pede atenção pelo "hoje" da Casa, e o Lembrete diário leva direto ao registro. Não é um app de finanças nem um gestor de arquivos genérico: o Gaveta sabe o que é uma Garantia e até quando ela cobre.

## Operating Context

- Instância própria, na rede de casa. O cadastro é fechado: só entra quem recebe um Convite ou está na Lista de permitidos.
- Os papéis entram como Anexos: foto tirada pela câmera do celular, PDF, ou o XML da NF-e, que pré-preenche a Compra.
- Um e-mail diário (Lembrete) junta as Pendências novas e abre o registro correspondente.
- Português do Brasil em tudo: datas dd/mm/aaaa, valores em reais (R$ 1.234,56), o "hoje" pelo fuso da Casa.

## Capabilities and Constraints

- Versão 1: acesso por e-mail e senha; Casas com Membros e Administradores; Cômodos; Compras com Bens (manual ou pelo XML da NF-e); Garantias do fabricante e estendidas, com a situação coberto, acabando, vencida ou sem garantia; Contas com pagamento e Recorrência; Anexos e Anotações em qualquer registro; Painel de Pendências; Lembrete por e-mail; busca por texto.
- Fora do produto (ADR 0003): finanças pessoais (orçamento, categorias, divisão de gastos, fatura do cartão) e documentos pessoais dos Membros.
- O vocabulário do `GLOSSARY.md` vale em toda tela. Termos a evitar ali (item, boleto, comentário, notificação) não aparecem na interface.
- Celular e desktop são desenhados cada um para o seu uso, não um esticado do outro. Toda tela nova começa por protótipos, que o usuário escolhe antes do código.
- O web é uma SPA com React e componentes do shadcn (Base UI, Tailwind 4). O sistema visual chega às telas pelo tema do shadcn.

## Brand Commitments

- Nome: Gaveta. Não há logo nem marca anterior.
- Voz: direta, em português do Brasil, com as palavras do glossário e sem jargão técnico.
- Anti-referências confirmadas: não parecer app de banco ou de finanças; não parecer brinquedo (colorido demais, ilustrações fofas, gamificação); não parecer o template genérico de dashboard de SaaS. Parecer uma ferramenta de trabalho densa não foi apontado como problema.
- Direção visual: **Carimbo**, escolhida no ticket #4 entre duas direções prototipadas nas quatro telas principais, em celular e desktop (a outra era Etiqueta, a régua da etiqueta de eficiência energética). Papel pardo de envelope na casca, papel ofício na área de trabalho e um carimbo datado de tinta em cada prazo e em cada coisa resolvida, com quem e quando. O sistema visual está no `DESIGN.md` e no tema de `apps/web/src/index.css`.

## Evidence on Hand

O repositório é público: não há nenhum dado real nele. Protótipos, telas de exemplo e testes usam dados fictícios (lojas, Bens, valores e datas inventados). Não há logo, fotos ou ilustrações próprias.

## Product Principles

1. **A resposta antes do cadastro.** Abrir um Bem mostra na hora se ele está coberto, até quando, e onde está a nota.
2. **O que pede atenção aparece sem procurar.** Contas atrasadas e Garantias acabando chegam ao Painel pelo "hoje" da Casa.
3. **Registrar no celular leva segundos.** Foto, valor, salvar; o detalhe pode ficar para o desktop.
4. **Tudo é da Casa.** A autoria aparece em cada registro, mas nenhum registro é de uma pessoa só.
