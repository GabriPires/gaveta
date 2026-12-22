import type { CasasRepository, Membro } from "#/modules/casas/repository/casas-repository.ts";

const porNome = new Intl.Collator("pt-BR", { sensitivity: "base" });

export function makeListarMembros({ casas }: { casas: CasasRepository }) {
  /** Os Membros da Casa: os Administradores primeiro, cada grupo pelo nome. */
  return async (casaId: string): Promise<Membro[]> => {
    const membros = await casas.forCasa(casaId).membros();
    return membros.toSorted((a, b) =>
      a.papel === b.papel ? porNome.compare(a.nome, b.nome) : a.papel === "administrador" ? -1 : 1,
    );
  };
}
