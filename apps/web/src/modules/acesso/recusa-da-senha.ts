import { mensagemDaFalha } from "@/lib/falhas";

/** Por que uma ação que pede a senha, com a sessão aberta, foi recusada. */
export function mensagemDaRecusa(motivo: string, acao: string): string {
  switch (motivo) {
    case "MUITAS_TENTATIVAS":
      return "Muitas tentativas seguidas. Espere alguns minutos e tente de novo.";
    case "UNAUTHORIZED":
      return `A sua sessão terminou. Entre de novo para ${acao}.`;
    default:
      return mensagemDaFalha(motivo, acao);
  }
}
