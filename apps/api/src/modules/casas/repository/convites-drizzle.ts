import { and, desc, eq, gt, isNull } from "drizzle-orm";
import { alias } from "drizzle-orm/pg-core";
import type { Db } from "#/db/db.ts";
import { user } from "#/modules/acesso/repository/schema.ts";
import type {
  Convite,
  ConvitesRepository,
} from "#/modules/casas/repository/convites-repository.ts";
import { casa, convite, membro } from "#/modules/casas/repository/schema.ts";

const paraInstante = (data: Date) => Temporal.Instant.fromEpochMilliseconds(data.getTime());
const paraData = (instante: Temporal.Instant) => new Date(instante.epochMilliseconds);

const colunasDoConvite = {
  id: convite.id,
  casaId: convite.casaId,
  email: convite.email,
  convidadoPorId: convite.convidadoPorId,
  enviadoEm: convite.enviadoEm,
  expiraEm: convite.expiraEm,
  aceitoEm: convite.aceitoEm,
  canceladoEm: convite.canceladoEm,
};

type LinhaDoConvite = { [K in keyof typeof colunasDoConvite]: (typeof convite.$inferSelect)[K] };

function paraConvite(linha: LinhaDoConvite): Convite {
  return {
    ...linha,
    enviadoEm: paraInstante(linha.enviadoEm),
    expiraEm: paraInstante(linha.expiraEm),
    aceitoEm: linha.aceitoEm && paraInstante(linha.aceitoEm),
    canceladoEm: linha.canceladoEm && paraInstante(linha.canceladoEm),
  };
}

/** Nem aceito, nem cancelado. */
const aberto = and(isNull(convite.aceitoEm), isNull(convite.canceladoEm));

/** Aberto, e ainda dentro do prazo em `agora`. */
const pendenteEm = (agora: Temporal.Instant) => and(aberto, gt(convite.expiraEm, paraData(agora)));

/** O Usuário com o e-mail do Convite, se ele já tem acesso. */
const convidado = alias(user, "convidado");

export function createConvitesDrizzle(db: Db): ConvitesRepository {
  return {
    forCasa: (casaId) => {
      const abertoDaCasa = (conviteId: string) =>
        and(eq(convite.id, conviteId), eq(convite.casaId, casaId), aberto);
      return {
        criar: async (email, envio) => {
          const [membroComOEmail] = await db
            .select({ usuarioId: membro.usuarioId })
            .from(membro)
            .innerJoin(user, eq(user.id, membro.usuarioId))
            .where(and(eq(membro.casaId, casaId), eq(user.email, email)));
          if (membroComOEmail) return "ja-e-membro";

          // O índice único dos Convites abertos barra o segundo para o mesmo e-mail na Casa.
          const [criado] = await db
            .insert(convite)
            .values({
              casaId,
              email,
              convidadoPorId: envio.convidadoPorId,
              tokenHash: envio.tokenHash,
              enviadoEm: paraData(envio.enviadoEm),
              expiraEm: paraData(envio.expiraEm),
            })
            .onConflictDoNothing()
            .returning(colunasDoConvite);
          return criado ? paraConvite(criado) : "convite-aberto";
        },
        abertos: async () => {
          const linhas = await db
            .select(colunasDoConvite)
            .from(convite)
            .where(and(eq(convite.casaId, casaId), aberto))
            .orderBy(desc(convite.enviadoEm));
          return linhas.map(paraConvite);
        },
        reenviar: async (conviteId, envio) => {
          const [reenviado] = await db
            .update(convite)
            .set({
              tokenHash: envio.tokenHash,
              convidadoPorId: envio.convidadoPorId,
              enviadoEm: paraData(envio.enviadoEm),
              expiraEm: paraData(envio.expiraEm),
            })
            .where(abertoDaCasa(conviteId))
            .returning(colunasDoConvite);
          return reenviado ? paraConvite(reenviado) : null;
        },
        cancelar: async (conviteId, canceladoEm) => {
          const cancelados = await db
            .update(convite)
            .set({ canceladoEm: paraData(canceladoEm) })
            .where(abertoDaCasa(conviteId))
            .returning({ id: convite.id });
          return cancelados.length > 0;
        },
        aceitar: (tokenHash, usuarioId, aceitoEm) =>
          db.transaction(async (tx) => {
            const aceitos = await tx
              .update(convite)
              .set({ aceitoEm: paraData(aceitoEm) })
              .where(
                and(
                  eq(convite.tokenHash, tokenHash),
                  eq(convite.casaId, casaId),
                  pendenteEm(aceitoEm),
                ),
              )
              .returning({ id: convite.id });
            if (aceitos.length === 0) return false;
            // Quem já era Membro continua com o papel que tinha.
            await tx
              .insert(membro)
              .values({ casaId, usuarioId, papel: "membro" })
              .onConflictDoNothing();
            return true;
          }),
      };
    },
    porToken: async (tokenHash) => {
      const [encontrado] = await db
        .select({
          ...colunasDoConvite,
          nomeDaCasa: casa.nome,
          nomeDeQuemConvidou: user.name,
          idDoConvidado: convidado.id,
        })
        .from(convite)
        .innerJoin(casa, eq(casa.id, convite.casaId))
        .innerJoin(user, eq(user.id, convite.convidadoPorId))
        .leftJoin(convidado, eq(convidado.email, convite.email))
        .where(eq(convite.tokenHash, tokenHash));
      if (!encontrado) return null;
      const { nomeDaCasa, nomeDeQuemConvidou, idDoConvidado, ...linha } = encontrado;
      return {
        ...paraConvite(linha),
        nomeDaCasa,
        nomeDeQuemConvidou,
        temAcesso: idDoConvidado !== null,
      };
    },
    temPendente: async (email, agora) => {
      const [pendente] = await db
        .select({ id: convite.id })
        .from(convite)
        .where(and(eq(convite.email, email), pendenteEm(agora)))
        .limit(1);
      return pendente !== undefined;
    },
  };
}
