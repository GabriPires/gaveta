import { normalizarEmail } from "#/modules/acesso/normalizar-email.ts";
import type { ListaDePermitidosRepository } from "#/modules/acesso/repository/lista-de-permitidos-repository.ts";

export function makeRemoverPermitido({
  listaDePermitidos,
}: {
  listaDePermitidos: ListaDePermitidosRepository;
}) {
  /** Devolve o e-mail normalizado, e se ele estava na lista. */
  return async (email: string) => {
    const normalizado = normalizarEmail(email);
    return { email: normalizado, removido: await listaDePermitidos.remover(normalizado) };
  };
}
