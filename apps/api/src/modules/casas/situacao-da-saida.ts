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
