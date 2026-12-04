import { normalizarEmail } from "#/modules/acesso/normalizar-email.ts";
import type { ListaDePermitidosRepository } from "#/modules/acesso/repository/lista-de-permitidos-repository.ts";

/**
 * A regra de entrada (ADR 0008): só se cadastra quem tem Convite pendente ou
 * está na Lista de permitidos. O caso do Convite entra com os Convites.
 */
export function makeAutorizarCadastro({
  listaDePermitidos,
}: {
  listaDePermitidos: ListaDePermitidosRepository;
}) {
  return (email: string) => listaDePermitidos.contem(normalizarEmail(email));
}
