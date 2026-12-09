import { createHash, randomBytes } from "node:crypto";

/**
 * O token do link de um Convite: 32 bytes aleatórios, em base64url. Ele só vai
 * no e-mail; o banco guarda o hash, para quem lê o banco não conseguir aceitar
 * um Convite.
 */
export function gerarTokenDoConvite(): { token: string; tokenHash: string } {
  const token = randomBytes(32).toString("base64url");
  return { token, tokenHash: hashDoToken(token) };
}

/** O SHA-256 do token, em hexadecimal: como o Convite é achado pelo link. */
export function hashDoToken(token: string): string {
  return createHash("sha256").update(token).digest("hex");
}
