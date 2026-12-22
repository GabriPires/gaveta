// PROTÓTIPO (ticket #11): dados fictícios das telas de Compra.
export const casa = { nome: "Casa da Praia", hoje: "2026-12-22" };
export const membro = { nome: "Ana Teste" };
export const comodos = ["Cozinha", "Lavanderia", "Quarto", "Sala"];

export const telasDaCompra = [
  { key: "nova", name: "Nova Compra, em branco" },
  { key: "preenchida", name: "Nova Compra, preenchida" },
  { key: "compra", name: "A Compra aberta" },
  { key: "excluir", name: "Excluir a Compra" },
  { key: "bem", name: "O Bem, com a Compra" },
] as const;

export type TelaDaCompra = (typeof telasDaCompra)[number]["key"];

export const formas = [
  { valor: "a-vista", nome: "À vista" },
  { valor: "cartao", nome: "Cartão" },
  { valor: "carne-ou-boleto", nome: "Carnê ou boleto" },
  { valor: "financiamento", nome: "Financiamento" },
] as const;

export type Forma = (typeof formas)[number]["valor"];

/** Um Bem como o formulário o guarda: tudo em texto. */
export interface BemDoRascunho {
  id: string;
  nome: string;
  marca: string;
  modelo: string;
  serie: string;
  comodo: string;
  valor: string;
}

export interface Rascunho {
  loja: string;
  data: string;
  total: string;
  forma: Forma;
  parcelas: string;
  bens: BemDoRascunho[];
}

export const bemEmBranco = (): BemDoRascunho => ({
  id: crypto.randomUUID(),
  nome: "",
  marca: "",
  modelo: "",
  serie: "",
  comodo: "",
  valor: "",
});

export const compraEmBranco = (): Rascunho => ({
  loja: "",
  data: casa.hoje,
  total: "",
  forma: "a-vista",
  parcelas: "1",
  bens: [bemEmBranco()],
});

export const compraDaCozinha: Rascunho = {
  loja: "Eletro Exemplo",
  data: "2026-12-18",
  total: "5.248,90",
  forma: "cartao",
  parcelas: "10",
  bens: [
    {
      id: "geladeira",
      nome: "Geladeira duplex",
      marca: "Frigel",
      modelo: "FX-480",
      serie: "FX480-22B-0193",
      comodo: "Cozinha",
      valor: "3.499,00",
    },
    {
      id: "fogao",
      nome: "Fogão 5 bocas",
      marca: "Fornax",
      modelo: "Chef 5Q",
      serie: "",
      comodo: "Cozinha",
      valor: "1.289,90",
    },
    {
      id: "micro-ondas",
      nome: "Micro-ondas",
      marca: "Fornax",
      modelo: "",
      serie: "",
      comodo: "Cozinha",
      valor: "",
    },
  ],
};

/** As outras Compras da Casa, para a variante que as lista. */
export const outrasCompras = [
  {
    id: "sofa",
    loja: "Móveis Modelo",
    data: "2026-11-05",
    bens: "Sofá 3 lugares e Poltrona",
    total: 420_000,
    pagamento: "Carnê ou boleto, 6×",
  },
  {
    id: "lavar",
    loja: "Eletro Exemplo",
    data: "2026-08-21",
    bens: "Máquina de lavar",
    total: 215_000,
    pagamento: "À vista",
  },
  {
    id: "tv",
    loja: "Loja Teste",
    data: "2025-11-28",
    bens: "Televisão 50 polegadas",
    total: 239_900,
    pagamento: "Cartão, 12×",
  },
];

export const autoria = ["Cadastrada por Ana Teste em 18 DEZ 2026, 19:20."];
