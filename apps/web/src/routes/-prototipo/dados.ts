// PROTÓTIPO (ticket #4): dados fictícios para comparar as direções visuais.
// Nada aqui é real: Casa, pessoas, lojas, marcas, números de série e valores são inventados.

export const hoje = "2026-12-03";

export const casa = { nome: "Casa do Bosque", outras: ["Apartamento da Praia"] };
export const usuario = "Marina";

export type SituacaoConta = "atrasada" | "vence-hoje" | "a-vencer" | "em-dia" | "paga";

export interface Conta {
  id: string;
  descricao: string;
  detalhe: string;
  vencimento: string;
  valor: number;
  estimado?: boolean;
  origem: string;
  situacao: SituacaoConta;
  dias: number;
  pagamento?: { data: string; valor: number; por: string };
}

export const contaAtrasada: Conta = {
  id: "internet-nov",
  descricao: "Internet",
  detalhe: "Novembro",
  vencimento: "2026-11-28",
  valor: 11990,
  origem: "Recorrência mensal, dia 28",
  situacao: "atrasada",
  dias: 5,
};

export const contasDoMes: Conta[] = [
  {
    id: "seguro",
    descricao: "Seguro residencial",
    detalhe: "Parcela 3 de 4",
    vencimento: "2026-12-01",
    valor: 7450,
    origem: "Avulsa",
    situacao: "paga",
    dias: -2,
    pagamento: { data: "2026-11-30", valor: 7450, por: "Marina" },
  },
  {
    id: "gas",
    descricao: "Gás",
    detalhe: "Dezembro",
    vencimento: "2026-12-02",
    valor: 5800,
    estimado: true,
    origem: "Recorrência mensal, dia 2",
    situacao: "paga",
    dias: -1,
    pagamento: { data: "2026-12-02", valor: 6130, por: "Téo" },
  },
  {
    id: "energia",
    descricao: "Energia",
    detalhe: "Dezembro",
    vencimento: "2026-12-03",
    valor: 28715,
    origem: "Recorrência mensal, dia 3",
    situacao: "vence-hoje",
    dias: 0,
  },
  {
    id: "condominio",
    descricao: "Condomínio",
    detalhe: "Dezembro",
    vencimento: "2026-12-05",
    valor: 81240,
    origem: "Recorrência mensal, dia 5",
    situacao: "a-vencer",
    dias: 2,
  },
  {
    id: "agua",
    descricao: "Água",
    detalhe: "Dezembro",
    vencimento: "2026-12-10",
    valor: 9632,
    estimado: true,
    origem: "Recorrência mensal, dia 10",
    situacao: "em-dia",
    dias: 7,
  },
  {
    id: "geladeira",
    descricao: "Geladeira",
    detalhe: "Parcela 9 de 10",
    vencimento: "2026-12-14",
    valor: 38990,
    origem: "Parcela da Compra na Eletrolar",
    situacao: "em-dia",
    dias: 11,
  },
  {
    id: "internet-dez",
    descricao: "Internet",
    detalhe: "Dezembro",
    vencimento: "2026-12-28",
    valor: 11990,
    origem: "Recorrência mensal, dia 28",
    situacao: "em-dia",
    dias: 25,
  },
];

export const aPagar = contasDoMes.filter((c) => c.situacao !== "paga");
export const pagas = contasDoMes.filter((c) => c.situacao === "paga");
export const totalAPagar = aPagar.reduce((s, c) => s + c.valor, 0);
export const totalPago = pagas.reduce((s, c) => s + (c.pagamento?.valor ?? 0), 0);

export const pendenciasDeContas = [contaAtrasada, ...aPagar.filter((c) => c.dias <= 3)];

export type SituacaoGarantia = "coberto" | "acabando" | "vencida" | "sem-garantia";

export interface Bem {
  id: string;
  nome: string;
  marca: string;
  modelo: string;
  comodo: string;
  cobertoAte?: string;
  situacao: SituacaoGarantia;
  dias?: number;
}

const geladeiraBem: Bem = {
  id: "geladeira",
  nome: "Geladeira Frost Free 375 L",
  marca: "Nórdica",
  modelo: "NF375X",
  comodo: "Cozinha",
  cobertoAte: "2028-03-14",
  situacao: "coberto",
  dias: 467,
};

export const bens: Bem[] = [
  {
    id: "notebook",
    nome: "Notebook 14 polegadas",
    marca: "Vértice",
    modelo: "Pro 14",
    comodo: "Escritório",
    cobertoAte: "2026-12-10",
    situacao: "acabando",
    dias: 7,
  },
  {
    id: "lavadora",
    nome: "Máquina de lavar 12 kg",
    marca: "Lavora",
    modelo: "LV12",
    comodo: "Lavanderia",
    cobertoAte: "2026-12-28",
    situacao: "acabando",
    dias: 25,
  },
  {
    id: "ar",
    nome: "Ar-condicionado 12.000 BTU",
    marca: "Brisa",
    modelo: "BS12",
    comodo: "Quarto",
    cobertoAte: "2027-01-05",
    situacao: "coberto",
    dias: 33,
  },
  geladeiraBem,

  {
    id: "tv",
    nome: "Smart TV 55 polegadas",
    marca: "Lumina",
    modelo: "55Q",
    comodo: "Sala",
    cobertoAte: "2027-06-20",
    situacao: "coberto",
    dias: 199,
  },
  {
    id: "micro",
    nome: "Micro-ondas 30 L",
    marca: "Nórdica",
    modelo: "MO30",
    comodo: "Cozinha",
    cobertoAte: "2026-08-02",
    situacao: "vencida",
    dias: -123,
  },
  {
    id: "sofa",
    nome: "Sofá retrátil 3 lugares",
    marca: "Sem marca",
    modelo: "",
    comodo: "Sala",
    situacao: "sem-garantia",
  },
];

export const pendenciasDeGarantias = bens.filter((b) => b.situacao === "acabando");

export const geladeira = {
  ...geladeiraBem,
  serie: "NF375X-2611-0048213",
  valor: 389900,
  compra: {
    loja: "Eletrolar Utilidades",
    data: "2026-03-14",
    total: 389900,
    forma: "Carnê ou boleto",
    parcelas: 10,
    contasGeradas: "10 Contas, a 9ª vence em 14/12",
  },
  garantias: [
    {
      tipo: "Estendida",
      quem: "Amparo Seguros",
      inicio: "2027-03-14",
      fim: "2028-03-14",
      anexo: "termo-garantia-estendida.pdf",
    },
    {
      tipo: "Do fabricante",
      quem: "Nórdica",
      inicio: "2026-03-14",
      fim: "2027-03-14",
      anexo: "certificado-nordica.pdf",
    },
  ],
  anexos: [
    {
      nome: "nota-fiscal-eletrolar.pdf",
      tipo: "PDF",
      tamanho: "184 KB",
      por: "Marina",
      em: "2026-03-14",
    },
    {
      nome: "termo-garantia-estendida.pdf",
      tipo: "PDF",
      tamanho: "1,1 MB",
      por: "Marina",
      em: "2026-03-15",
    },
    {
      nome: "etiqueta-numero-de-serie.jpg",
      tipo: "JPG",
      tamanho: "2,4 MB",
      por: "Téo",
      em: "2026-03-16",
    },
  ],
  anotacoes: [
    {
      autor: "Téo",
      em: "02/10/2026 às 18:40",
      texto:
        "O técnico disse que a borracha da porta é peça fácil de achar; não vale acionar a Garantia por isso.",
    },
    {
      autor: "Marina",
      em: "15/03/2026 às 10:12",
      texto: "A estendida da Amparo cobre compressor e placa. O número da apólice está no termo.",
    },
  ],
  autoria: "Cadastrado por Marina em 14/03/2026 · alterado por Téo em 02/10/2026",
};

export const novaCompra = {
  loja: "Casa & Cia Utilidades",
  data: "2026-12-03",
  total: 124980,
  forma: "cartao",
  parcelas: 3,
  bens: [
    {
      nome: "Aspirador vertical",
      marca: "Turbo",
      modelo: "AV20",
      comodo: "Lavanderia",
      valor: 89990,
      garantia: "12",
    },
    {
      nome: "Liquidificador",
      marca: "Turbo",
      modelo: "LQ9",
      comodo: "Cozinha",
      valor: 34990,
      garantia: "12",
    },
  ],
};

export const comodos = ["Cozinha", "Lavanderia", "Sala", "Quarto", "Escritório", "Banheiro"];
