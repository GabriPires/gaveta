import { testarListaDePermitidosRepository } from "#/modules/acesso/repository/lista-de-permitidos-contract.ts";
import { createListaDePermitidosEmMemoria } from "#/modules/acesso/repository/lista-de-permitidos-em-memoria.ts";

testarListaDePermitidosRepository("em memória", async () => ({
  repository: createListaDePermitidosEmMemoria(),
  [Symbol.asyncDispose]: async () => {},
}));
