import { describe, expect, test } from "vitest";
import type { CasasRepository } from "#/modules/casas/repository/casas-repository.ts";
import type { ComodosRepository } from "#/modules/casas/repository/comodos-repository.ts";

export interface RepositorioDeTeste extends AsyncDisposable {
  repository: ComodosRepository;
  /** As Casas sobre o mesmo banco: todo Cômodo é de uma. */
  casas: CasasRepository;
  /** Cria um Usuário e devolve o id dele. */
  criarUsuario(nome: string, email: string): Promise<string>;
}

const criadaEm = Temporal.Instant.from("2026-03-10T12:00:00Z");

/** Duas Casas de pessoas diferentes, com os Cômodos de cada uma. */
async function criarCasasVizinhas(teste: RepositorioDeTeste) {
  const criar = async (nome: string, email: string, nomeDaCasa: string) => {
    const administradorId = await teste.criarUsuario(nome, email);
    const casa = await teste.casas.criar({
      nome: nomeDaCasa,
      fuso: "America/Sao_Paulo",
      administradorId,
      criadaEm,
    });
    return teste.repository.forCasa(casa.id);
  };
  return {
    daAna: await criar("Ana Teste", "ana@exemplo.com", "Casa da Praia"),
    doBruno: await criar("Bruno Teste", "bruno@exemplo.com", "Apartamento"),
  };
}

const porNome = (comodos: { nome: string }[]) =>
  comodos.map((comodo) => comodo.nome).toSorted((a, b) => a.localeCompare(b));

/** A suíte que todo adaptador dos Cômodos passa (ADR 0007). */
export function testarComodosRepository(
  adaptador: string,
  criar: () => Promise<RepositorioDeTeste>,
) {
  describe(`ComodosRepository (${adaptador})`, () => {
    test("deve listar os Cômodos criados na Casa, e só os dela", async () => {
      await using teste = await criar();
      const { daAna, doBruno } = await criarCasasVizinhas(teste);

      const cozinha = await daAna.criar("Cozinha");
      await daAna.criar("Lavanderia");
      await doBruno.criar("Varanda");

      expect(cozinha).toEqual({ id: expect.any(String), nome: "Cozinha" });
      expect(porNome(await daAna.todos())).toEqual(["Cozinha", "Lavanderia"]);
      expect(await daAna.todos()).toContainEqual(cozinha);
      expect(porNome(await doBruno.todos())).toEqual(["Varanda"]);
    });

    test("deve recusar o nome que a Casa já tem, sem diferenciar maiúsculas, e aceitá-lo em outra Casa", async () => {
      await using teste = await criar();
      const { daAna, doBruno } = await criarCasasVizinhas(teste);
      await daAna.criar("Área de serviço");

      expect(await daAna.criar("ÁREA DE SERVIÇO")).toBe("comodo-repetido");
      expect(await doBruno.criar("área de serviço")).toMatchObject({ nome: "área de serviço" });

      expect(porNome(await daAna.todos())).toEqual(["Área de serviço"]);
    });

    test("deve renomear o Cômodo, e aceitar trocar só as maiúsculas do próprio nome", async () => {
      await using teste = await criar();
      const { daAna } = await criarCasasVizinhas(teste);
      const cozinha = (await daAna.criar("cozinha")) as { id: string };

      expect(await daAna.renomear(cozinha.id, "Cozinha")).toEqual({
        id: cozinha.id,
        nome: "Cozinha",
      });
      expect(await daAna.renomear(cozinha.id, "Copa")).toEqual({ id: cozinha.id, nome: "Copa" });

      expect(await daAna.todos()).toEqual([{ id: cozinha.id, nome: "Copa" }]);
    });

    test("deve recusar renomear para o nome de outro Cômodo da Casa, sem mudar nada", async () => {
      await using teste = await criar();
      const { daAna } = await criarCasasVizinhas(teste);
      await daAna.criar("Cozinha");
      const copa = (await daAna.criar("Copa")) as { id: string };

      expect(await daAna.renomear(copa.id, "COZINHA")).toBe("comodo-repetido");

      expect(porNome(await daAna.todos())).toEqual(["Copa", "Cozinha"]);
    });

    test("deve deixar intocado o Cômodo de outra Casa ao renomear e remover", async () => {
      await using teste = await criar();
      const { daAna, doBruno } = await criarCasasVizinhas(teste);
      const cozinha = (await daAna.criar("Cozinha")) as { id: string };

      expect(await doBruno.renomear(cozinha.id, "Garagem")).toBeNull();
      expect(await doBruno.remover(cozinha.id)).toBe(false);

      expect(await daAna.todos()).toEqual([{ id: cozinha.id, nome: "Cozinha" }]);
    });

    test("deve remover o Cômodo, que sai da lista", async () => {
      await using teste = await criar();
      const { daAna } = await criarCasasVizinhas(teste);
      const cozinha = (await daAna.criar("Cozinha")) as { id: string };
      await daAna.criar("Lavanderia");

      expect(await daAna.remover(cozinha.id)).toBe(true);

      expect(porNome(await daAna.todos())).toEqual(["Lavanderia"]);
      expect(await daAna.remover(cozinha.id)).toBe(false);
      expect(await daAna.renomear(cozinha.id, "Copa")).toBeNull();
    });
  });
}
