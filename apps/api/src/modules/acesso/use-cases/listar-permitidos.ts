import type { ListaDePermitidosRepository } from "#/modules/acesso/repository/lista-de-permitidos-repository.ts";

export function makeListarPermitidos({
  listaDePermitidos,
}: {
  listaDePermitidos: ListaDePermitidosRepository;
}) {
  /** Em ordem alfabética. */
  return () => listaDePermitidos.listar();
}
