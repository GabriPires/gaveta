// PROTÓTIPO (ticket #8): os estados e os dados fictícios das telas de Convite.
export const telasDosConvites = [
  { key: "lista", name: "Convites abertos" },
  { key: "vazia", name: "Nenhum Convite" },
  { key: "convidar", name: "Convidando" },
] as const;

export type TelaDosConvites = (typeof telasDosConvites)[number]["key"];

export const telasDoLink = [
  { key: "criar-acesso", name: "Sem acesso: criar" },
  { key: "entrar", name: "Com acesso: entrar" },
  { key: "aceitar", name: "Sessão com o e-mail certo" },
  { key: "outro-email", name: "Sessão de outro e-mail" },
  { key: "expirado", name: "Expirado" },
  { key: "cancelado", name: "Cancelado" },
  { key: "aceito", name: "Já aceito" },
  { key: "invalido", name: "Link inválido" },
] as const;

export type TelaDoLink = (typeof telasDoLink)[number]["key"];

export const casa = { nome: "Casa da Praia", hoje: "2026-03-12" };
export const administradora = { nome: "Ana Teste", email: "ana@exemplo.com" };

export interface ConviteFicticio {
  id: string;
  email: string;
  enviadoEm: string;
  expiraEm: string;
  situacao: "pendente" | "expirado";
}

export const convitesFicticios: ConviteFicticio[] = [
  {
    id: "c1",
    email: "bruno@exemplo.com",
    enviadoEm: "2026-03-11",
    expiraEm: "2026-03-18",
    situacao: "pendente",
  },
  {
    id: "c2",
    email: "carla.souza@exemplo.com",
    enviadoEm: "2026-03-07",
    expiraEm: "2026-03-14",
    situacao: "pendente",
  },
  {
    id: "c3",
    email: "davi@exemplo.com",
    enviadoEm: "2026-03-01",
    expiraEm: "2026-03-08",
    situacao: "expirado",
  },
];

/** O Convite que o link do e-mail abre. */
export const conviteDoLink = {
  casa: "Casa da Praia",
  convidadoPor: "Ana Teste",
  email: "bruno@exemplo.com",
  expiraEm: "2026-03-18",
};

const meses = ["JAN", "FEV", "MAR", "ABR", "MAI", "JUN", "JUL", "AGO", "SET", "OUT", "NOV", "DEZ"];

/** "18 MAR", a forma curta do datador. */
export function dataCurta(data: string) {
  const [, mes, dia] = data.split("-");
  return `${dia} ${meses[Number(mes) - 1]}`;
}

/** Os dias entre o "hoje" da Casa e a data. */
export function diasAte(data: string) {
  return Math.round((Date.parse(data) - Date.parse(casa.hoje)) / 86_400_000);
}
