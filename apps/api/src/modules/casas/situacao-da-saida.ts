import type { Papel, SituacaoDaSaida } from "@gaveta/shared";

/**
 * A situação da saída do Usuário, entre os Membros que a Casa tem agora, ou
 * `null` quando ele não é um deles.
 */
export function situacaoDaSaida(
  membros: readonly { usuarioId: string; papel: Papel }[],
  usuarioId: string,
): SituacaoDaSaida | null {
  if (!membros.some((membro) => membro.usuarioId === usuarioId)) return null;
  const outros = membros.filter((membro) => membro.usuarioId !== usuarioId);
  if (outros.length === 0) return "sozinho";
  return outros.some((membro) => membro.papel === "administrador")
    ? "livre"
    : "ultimo-administrador";
}

/** Por que o Usuário não pode sair de todas as Casas de uma vez. */
export type RecusaDaSaida = "ultimo-administrador" | "casas-por-confirmar";

/**
 * Por que o Usuário não pode sair de todas estas Casas, ou `null` quando pode.
 * As Casas em que ele está sozinho são excluídas junto, então ele precisa ter
 * confirmado cada uma.
 */
export function recusaDaSaida(
  saidas: readonly { casaId: string; situacao: SituacaoDaSaida | null }[],
  casasConfirmadas: readonly string[],
): RecusaDaSaida | null {
  if (saidas.some(({ situacao }) => situacao === "ultimo-administrador")) {
    return "ultimo-administrador";
  }
  return saidas.every(
    ({ casaId, situacao }) => situacao !== "sozinho" || casasConfirmadas.includes(casaId),
  )
    ? null
    : "casas-por-confirmar";
}
