import type { SituacaoDaSaida } from "@gaveta/shared";
import { and, eq } from "drizzle-orm";
import type { Db } from "#/db/db.ts";
import { user } from "#/modules/acesso/repository/schema.ts";
import type { CasasRepository } from "#/modules/casas/repository/casas-repository.ts";
import { casa, membro, ultimaCasa } from "#/modules/casas/repository/schema.ts";
import { situacaoDaSaida } from "#/modules/casas/situacao-da-saida.ts";

const colunasDaCasa = { id: casa.id, nome: casa.nome, fuso: casa.fuso };
const casaDoMembro = { ...colunasDaCasa, papel: membro.papel };

const colunasDoMembro = {
  usuarioId: membro.usuarioId,
  nome: user.name,
  email: user.email,
  papel: membro.papel,
};

type Transacao = Parameters<Parameters<Db["transaction"]>[0]>[0];

export function createCasasDrizzle(db: Db): CasasRepository {
  return {
    criar: ({ nome, fuso, administradorId, criadaEm }) =>
      db.transaction(async (tx) => {
        const [criada] = await tx
          .insert(casa)
          .values({ nome, fuso, criadaEm: new Date(criadaEm.epochMilliseconds) })
          .returning(colunasDaCasa);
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

      /**
       * Muda quem participa da Casa a partir da situação da saída do Usuário. A
       * linha da Casa fica travada até o fim: dois pedidos ao mesmo tempo, ou um
       * Convite aceito no meio, veem um o resultado do outro.
       */
      const comASaidaDe = <T>(
        usuarioId: string,
        mudar: (tx: Transacao, situacao: SituacaoDaSaida | null) => Promise<T>,
      ) =>
        db.transaction(async (tx) => {
          await tx.select({ id: casa.id }).from(casa).where(eq(casa.id, casaId)).for("update");
          const membros = await tx
            .select({ usuarioId: membro.usuarioId, papel: membro.papel })
            .from(membro)
            .where(eq(membro.casaId, casaId));
          return mudar(tx, situacaoDaSaida(membros, usuarioId));
        });

      /** Tudo o que é da Casa vai junto pelas chaves estrangeiras (on delete cascade). */
      const excluir = async (conexao: Db | Transacao) => {
        const excluidas = await conexao
          .delete(casa)
          .where(eq(casa.id, casaId))
          .returning({ id: casa.id });
        return excluidas.length > 0;
      };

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
        membros: () =>
          db
            .select(colunasDoMembro)
            .from(membro)
            .innerJoin(user, eq(user.id, membro.usuarioId))
            .where(eq(membro.casaId, casaId)),
        mudarPapel: (usuarioId, papel) =>
          comASaidaDe(usuarioId, async (tx, situacao) => {
            // Rebaixar o último Administrador deixaria a Casa como se ele saísse.
            if (papel === "membro" && situacao !== null && situacao !== "livre") {
              return "ultimo-administrador";
            }
            const [mudado] = await tx
              .update(membro)
              .set({ papel })
              .from(user)
              .where(and(participacao(usuarioId), eq(user.id, membro.usuarioId)))
              .returning(colunasDoMembro);
            return mudado ?? null;
          }),
        removerMembro: (usuarioId) =>
          comASaidaDe(usuarioId, async (tx, situacao) => {
            if (situacao === null) return "nao-encontrado";
            if (situacao !== "livre") return "ultimo-administrador";
            await tx.delete(membro).where(participacao(usuarioId));
            return "removido";
          }),
        editar: async ({ nome, fuso }) => {
          const [editada] = await db
            .update(casa)
            .set({ nome, fuso })
            .where(eq(casa.id, casaId))
            .returning(colunasDaCasa);
          return editada ?? null;
        },
        excluir: () => excluir(db),
        excluirSeSozinho: (usuarioId) =>
          comASaidaDe(usuarioId, async (tx, situacao) => situacao === "sozinho" && excluir(tx)),
      };
    },
  };
}
