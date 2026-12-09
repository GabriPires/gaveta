import { codigosDosConvites } from "@gaveta/shared";

/**
 * O corpo do 404 dos Convites: nenhum Convite tem o token do link, ou nenhum
 * Convite aberto da Casa tem o id da rota.
 */
export const conviteNaoEncontrado = {
  code: codigosDosConvites.conviteNaoEncontrado,
  message: "Convite não encontrado.",
} as const;
