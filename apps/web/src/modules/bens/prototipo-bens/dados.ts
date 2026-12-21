// PROTÓTIPO (ticket #10): os estados e os dados fictícios das telas de Bens e Cômodos.
// Marcas, modelos, números de série e valores inventados: o repositório é público.

export const telasDosBens = [
  { key: "lista", name: "Lista de Bens" },
  { key: "detalhe", name: "Um Bem aberto" },
  { key: "novo", name: "Novo Bem" },
  { key: "editar", name: "Editando um Bem" },
  { key: "comodos", name: "Cômodos" },
  { key: "vazia", name: "Casa sem Bens" },
] as const;

export type TelaDosBens = (typeof telasDosBens)[number]["key"];

export const casa = { nome: "Casa da Praia", hoje: "2026-03-12" };
export const membro = { nome: "Ana Teste" };

export interface ComodoFicticio {
  id: string;
  nome: string;
}

export interface AutoriaFicticia {
  criadoPor: string;
  criadoEm: string;
  alteradoPor: string;
  alteradoEm: string;
}

export interface DadosDoBemFicticio {
  nome: string;
  marca: string | null;
  modelo: string | null;
  numeroDeSerie: string | null;
  comodoId: string | null;
  /** Em centavos. */
  valor: number | null;
}

export interface BemFicticio extends DadosDoBemFicticio {
  id: string;
  autoria: AutoriaFicticia;
}

export const comodosFicticios: ComodoFicticio[] = [
  { id: "cozinha", nome: "Cozinha" },
  { id: "sala", nome: "Sala" },
  { id: "lavanderia", nome: "Lavanderia" },
  { id: "quarto", nome: "Quarto do casal" },
  { id: "escritorio", nome: "Escritório" },
];

const pelaAna = (criadoEm: string): AutoriaFicticia => ({
  criadoPor: "Ana Teste",
  criadoEm,
  alteradoPor: "Ana Teste",
  alteradoEm: criadoEm,
});

export const bensFicticios: BemFicticio[] = [
  {
    id: "geladeira",
    nome: "Geladeira duplex",
    marca: "Frigel",
    modelo: "FX-480",
    numeroDeSerie: "FX480-22B-0193",
    comodoId: "cozinha",
    valor: 349_900,
    autoria: {
      criadoPor: "Ana Teste",
      criadoEm: "2026-03-02T12:40:00Z",
      alteradoPor: "Bruno Teste",
      alteradoEm: "2026-03-11T21:05:00Z",
    },
  },
  {
    id: "fogao",
    nome: "Fogão 5 bocas",
    marca: "Fornax",
    modelo: "Chef 5Q",
    numeroDeSerie: "5Q-88412",
    comodoId: "cozinha",
    valor: 128_990,
    autoria: pelaAna("2026-03-02T12:52:00Z"),
  },
  {
    id: "micro-ondas",
    nome: "Micro-ondas",
    marca: "Fornax",
    modelo: "MO-30",
    numeroDeSerie: null,
    comodoId: "cozinha",
    valor: null,
    autoria: pelaAna("2026-03-02T13:01:00Z"),
  },
  {
    id: "lavadora",
    nome: "Máquina de lavar",
    marca: "Lavamax",
    modelo: "LV-12",
    numeroDeSerie: "LV12-0045-7781",
    comodoId: "lavanderia",
    valor: 215_000,
    autoria: pelaAna("2026-03-03T22:15:00Z"),
  },
  {
    id: "sofa",
    nome: "Sofá retrátil",
    marca: null,
    modelo: null,
    numeroDeSerie: null,
    comodoId: "sala",
    valor: 280_000,
    autoria: {
      criadoPor: "Bruno Teste",
      criadoEm: "2026-03-05T19:30:00Z",
      alteradoPor: "Bruno Teste",
      alteradoEm: "2026-03-05T19:30:00Z",
    },
  },
  {
    id: "tv",
    nome: "Televisão 50 polegadas",
    marca: "Tela Viva",
    modelo: "TV50-U",
    numeroDeSerie: "TV50U-77120",
    comodoId: "sala",
    valor: 269_900,
    autoria: pelaAna("2026-03-05T19:41:00Z"),
  },
  {
    id: "ar",
    nome: "Ar-condicionado",
    marca: "Clima Bom",
    modelo: "CB-12",
    numeroDeSerie: "CB12-990-3321",
    comodoId: "quarto",
    valor: 199_900,
    autoria: pelaAna("2026-03-06T11:12:00Z"),
  },
  {
    id: "ventilador",
    nome: "Ventilador de teto",
    marca: null,
    modelo: null,
    numeroDeSerie: null,
    comodoId: "quarto",
    valor: null,
    autoria: pelaAna("2026-03-06T11:20:00Z"),
  },
  {
    id: "notebook",
    nome: "Notebook",
    marca: "Ventura",
    modelo: "V14",
    numeroDeSerie: "V14-2026-00871",
    comodoId: "escritorio",
    valor: 420_000,
    autoria: pelaAna("2026-03-08T14:03:00Z"),
  },
  {
    id: "furadeira",
    nome: "Furadeira",
    marca: "Pratik",
    modelo: "F-600",
    numeroDeSerie: null,
    comodoId: null,
    valor: null,
    autoria: {
      criadoPor: "Bruno Teste",
      criadoEm: "2026-03-09T16:47:00Z",
      alteradoPor: "Bruno Teste",
      alteradoEm: "2026-03-09T16:47:00Z",
    },
  },
];
