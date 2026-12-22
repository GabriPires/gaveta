import { codigosDasCasas } from "@gaveta/shared";

/** O corpo do 404 da Casa que não existe, o mesmo para quem não é Membro dela (ADR 0007). */
export const casaNaoEncontrada = {
  code: codigosDasCasas.casaNaoEncontrada,
  message: "Casa não encontrada.",
} as const;
