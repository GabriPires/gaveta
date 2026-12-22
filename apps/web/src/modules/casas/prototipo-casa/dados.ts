// PROTÓTIPO (ticket #9): dados fictícios da administração da Casa.
import type { Papel, SituacaoDaSaida } from "@gaveta/shared";

export const telasDaCasa = [
  { key: "membros", name: "Membros" },
  { key: "membro", name: "Um Membro aberto" },
  { key: "dados", name: "Nome e fuso" },
  { key: "sair", name: "Sair da Casa" },
  { key: "excluir", name: "Excluir a Casa" },
  { key: "acesso", name: "Excluir o acesso" },
  { key: "como-membro", name: "Vista de um Membro" },
] as const;

export type TelaDaCasa = (typeof telasDaCasa)[number]["key"];

export interface MembroFicticio {
  id: string;
  nome: string;
  email: string;
  papel: Papel;
}

export const membrosIniciais: MembroFicticio[] = [
  { id: "ana", nome: "Ana Teste", email: "ana@exemplo.com", papel: "administrador" },
  { id: "bruno", nome: "Bruno Teste", email: "bruno@exemplo.com", papel: "membro" },
  { id: "carla", nome: "Carla Teste", email: "carla@exemplo.com", papel: "membro" },
];

export const convitesIniciais = [
  { id: "diego", email: "diego@exemplo.com", valeAte: "2026-12-28", expirado: false },
  { id: "elisa", email: "elisa@exemplo.com", valeAte: "2026-12-15", expirado: true },
];

export const hoje = "2026-12-22";

export interface SaidaFicticia {
  id: string;
  nome: string;
  situacao: SituacaoDaSaida;
}

/** As outras Casas de quem vê, na exclusão do acesso. A Casa da Praia sai do estado. */
export const outrasCasas: SaidaFicticia[] = [
  { id: "apartamento", nome: "Apartamento", situacao: "livre" },
  { id: "sitio", nome: "Sítio", situacao: "sozinho" },
];

export const nomeDoPapel: Record<Papel, string> = {
  administrador: "Administrador",
  membro: "Membro",
};
