import { and, eq } from "drizzle-orm";
import type { Db } from "#/db/db.ts";
import { user } from "#/modules/acesso/repository/schema.ts";
import { casa } from "#/modules/casas/repository/schema.ts";
import { compra } from "#/modules/compras/repository/schema.ts";

export type Transacao = Parameters<Parameters<Db["transaction"]>[0]>[0];

/**
 * Segura a Casa e, quando alguém assina, antes dela o Usuário, para uma
 * transação que vai travar mais de um registro da Casa. É a ordem das travas do
 * CODING_STANDARDS.md: gravar um registro também segura a Casa e o Usuário que
 * ele referencia, e sem isto os seguraria por último. Vários pedidos podem
 * segurar ao mesmo tempo; só quem exclui a Casa ou o Usuário espera.
 */
export async function segurarCasa(
  tx: Transacao,
  casaId: string,
  usuarioId?: string,
): Promise<void> {
  if (usuarioId !== undefined) {
    await tx.select({ id: user.id }).from(user).where(eq(user.id, usuarioId)).for("key share");
  }
  await tx.select({ id: casa.id }).from(casa).where(eq(casa.id, casaId)).for("key share");
}

/**
 * Trava a Compra até o fim da transação: os Bens dela não entram nem saem por
 * outro pedido. Vem depois de `segurarCasa`. `false` quando ela não é desta Casa.
 */
export async function travarCompra(
  tx: Transacao,
  casaId: string,
  compraId: string,
): Promise<boolean> {
  const travadas = await tx
    .select({ id: compra.id })
    .from(compra)
    .where(and(eq(compra.id, compraId), eq(compra.casaId, casaId)))
    .for("update");
  return travadas.length > 0;
}
