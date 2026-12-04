import { closeDb, createDb } from "#/db/db.ts";
import { loadEnvOrExit } from "#/env.ts";
import { createListaDePermitidosDrizzle } from "#/modules/acesso/repository/lista-de-permitidos-drizzle.ts";
import type { ListaDePermitidosRepository } from "#/modules/acesso/repository/lista-de-permitidos-repository.ts";
import {
  EmailInvalidoError,
  makeAdicionarPermitido,
} from "#/modules/acesso/use-cases/adicionar-permitido.ts";
import { makeListarPermitidos } from "#/modules/acesso/use-cases/listar-permitidos.ts";
import { makeRemoverPermitido } from "#/modules/acesso/use-cases/remover-permitido.ts";

const uso = `Uso: permitidos <comando>

  adicionar <e-mail>   põe o e-mail na Lista de permitidos
  remover <e-mail>     tira o e-mail da Lista de permitidos
  listar               mostra os e-mails da Lista de permitidos`;

export interface Output {
  log(linha: string): void;
  error(linha: string): void;
}

/**
 * O comando de terminal que gere a Lista de permitidos (não há tela para ela).
 * Devolve o código de saída do processo.
 */
export async function runListaDePermitidosCommand(
  args: string[],
  deps: { listaDePermitidos: ListaDePermitidosRepository },
  output: Output,
): Promise<number> {
  const [comando, email, ...sobra] = args;

  if (comando === "listar" && email === undefined) {
    const emails = await makeListarPermitidos(deps)();
    if (emails.length === 0) output.log("A Lista de permitidos está vazia.");
    for (const permitido of emails) output.log(permitido);
    return 0;
  }

  if (comando === "adicionar" && email !== undefined && sobra.length === 0) {
    try {
      const resultado = await makeAdicionarPermitido(deps)(email);
      output.log(
        resultado.adicionado
          ? `${resultado.email} entrou na Lista de permitidos.`
          : `${resultado.email} já estava na Lista de permitidos.`,
      );
      return 0;
    } catch (error) {
      if (!(error instanceof EmailInvalidoError)) throw error;
      output.error(error.message);
      return 1;
    }
  }

  if (comando === "remover" && email !== undefined && sobra.length === 0) {
    const resultado = await makeRemoverPermitido(deps)(email);
    output.log(
      resultado.removido
        ? `${resultado.email} saiu da Lista de permitidos.`
        : `${resultado.email} não estava na Lista de permitidos.`,
    );
    return 0;
  }

  output.error(uso);
  return 1;
}

if (import.meta.main) {
  const env = loadEnvOrExit(process.env);
  const db = createDb(env.DATABASE_URL);
  try {
    process.exitCode = await runListaDePermitidosCommand(
      process.argv.slice(2),
      { listaDePermitidos: createListaDePermitidosDrizzle(db) },
      console,
    );
  } finally {
    await closeDb(db);
  }
}
