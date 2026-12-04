import { and, eq } from "drizzle-orm";
import type { Db } from "#/db/db.ts";
import type { CasasRepository } from "#/modules/casas/repository/casas-repository.ts";
import { casa, membro, ultimaCasa } from "#/modules/casas/repository/schema.ts";

const casaDoMembro = { id: casa.id, nome: casa.nome, fuso: casa.fuso, papel: membro.papel };

export function createCasasDrizzle(db: Db): CasasRepository {
  return {
    criar: ({ nome, fuso, administradorId, criadaEm }) =>
      db.transaction(async (tx) => {
        const [criada] = await tx
          .insert(casa)
          .values({ nome, fuso, criadaEm: new Date(criadaEm.epochMilliseconds) })
          .returning({ id: casa.id, nome: casa.nome, fuso: casa.fuso });
        if (!criada) throw new Error("A Casa não foi criada.");
        await tx
          .insert(membro)
          .values({ casaId: criada.id, usuarioId: administradorId, papel: "administrador" });
        return criada;
      }),
    doUsuario: async (usuarioId) => {
      const [casas, [ultima]] = await Promise.all([
        db
          .select(casaDoMembro)
          .from(membro)
          .innerJoin(casa, eq(casa.id, membro.casaId))
          .where(eq(membro.usuarioId, usuarioId)),
        db
          .select({ casaId: ultimaCasa.casaId })
          .from(ultimaCasa)
          .where(eq(ultimaCasa.usuarioId, usuarioId)),
      ]);
      return { casas, ultimaCasaId: ultima?.casaId ?? null };
    },
    forCasa: (casaId) => {
      const participacao = (usuarioId: string) =>
        and(eq(membro.casaId, casaId), eq(membro.usuarioId, usuarioId));
      return {
        doMembro: async (usuarioId) => {
          const [encontrada] = await db
            .select(casaDoMembro)
            .from(membro)
            .innerJoin(casa, eq(casa.id, membro.casaId))
            .where(participacao(usuarioId));
          return encontrada ?? null;
        },
        usar: async (usuarioId) => {
          // Só grava a partir da participação: quem não é Membro não gera linha nenhuma.
          const gravadas = await db
            .insert(ultimaCasa)
            .select(
              db
                .select({ usuarioId: membro.usuarioId, casaId: membro.casaId })
                .from(membro)
                .where(participacao(usuarioId)),
            )
            .onConflictDoUpdate({ target: ultimaCasa.usuarioId, set: { casaId } })
            .returning();
          return gravadas.length > 0;
        },
      };
    },
  };
}
