import { z } from "zod";
import { normalizarEmail } from "#/modules/acesso/normalizar-email.ts";
import type { ListaDePermitidosRepository } from "#/modules/acesso/repository/lista-de-permitidos-repository.ts";

export class EmailInvalidoError extends Error {
  readonly email: string;

  constructor(email: string) {
    super(`“${email}” não é um e-mail válido.`);
    this.name = "EmailInvalidoError";
    this.email = email;
  }
}

export function makeAdicionarPermitido({
  listaDePermitidos,
}: {
  listaDePermitidos: ListaDePermitidosRepository;
}) {
  /** Devolve o e-mail como ficou guardado, e se ele ainda não estava na lista. */
  return async (email: string) => {
    const normalizado = normalizarEmail(email);
    if (!z.email().safeParse(normalizado).success) throw new EmailInvalidoError(email);
    return { email: normalizado, adicionado: await listaDePermitidos.adicionar(normalizado) };
  };
}
