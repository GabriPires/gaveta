/** O código do Postgres para a violação de um índice único. */
const unique_violation = "23505";

const codigo = (erro: unknown) =>
  typeof erro === "object" && erro !== null && "code" in erro ? erro.code : undefined;

/**
 * Se o erro é a violação de um índice único, vinda do Postgres ou embrulhada
 * pelo Drizzle (que guarda o erro do Postgres em `cause`).
 */
export function isViolacaoDeUnicidade(erro: unknown): boolean {
  const causa = erro instanceof Error ? erro.cause : undefined;
  return codigo(erro) === unique_violation || codigo(causa) === unique_violation;
}
