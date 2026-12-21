import { describe, expect, test } from "vitest";
import type { Assinatura } from "#/autoria/autoria.ts";
import type { CasasRepository } from "#/modules/casas/repository/casas-repository.ts";
import type { ComodosRepository } from "#/modules/casas/repository/comodos-repository.ts";

export interface RepositorioDeTeste extends AsyncDisposable {
  repository: ComodosRepository;
  /** As Casas sobre o mesmo banco: todo Cômodo é de uma. */
  casas: CasasRepository;
  /** Cria um Usuário e devolve o id dele. */
  criarUsuario(nome: string, email: string): Promise<string>;
}

const criadoEm = Temporal.Instant.from("2026-03-10T12:00:00Z");

/** Duas Casas de pessoas diferentes, com os Cômodos de cada uma e a assinatura de quem as administra. */
async function criarCasasVizinhas(teste: RepositorioDeTeste) {
  const criar = async (nome: string, email: string, nomeDaCasa: string) => {
    const id = await teste.criarUsuario(nome, email);
    const casa = await teste.casas.criar({
      nome: nomeDaCasa,
      fuso: "America/Sao_Paulo",
      administradorId: id,
      criadaEm: criadoEm,
    });
    const assinatura: Assinatura = { por: { id, nome }, em: criadoEm };
    return { id, assinatura, comodos: teste.repository.forCasa(casa.id) };
  };
  return {
    ana: await criar("Ana Teste", "ana@exemplo.com", "Casa da Praia"),
    bruno: await criar("Bruno Teste", "bruno@exemplo.com", "Apartamento"),
  };
}

const porNome = (comodos: { nome: string }[]) =>
  comodos.map((comodo) => comodo.nome).toSorted((a, b) => a.localeCompare(b));

/** O id do Cômodo gravado, falhando o teste se veio uma recusa. */
function idDe(gravado: { id: string } | string | null): string {
  if (gravado === null || typeof gravado === "string") {
    throw new Error(`O Cômodo não foi gravado: ${gravado}`);
  }
  return gravado.id;
}

/** A suíte que todo adaptador dos Cômodos passa (ADR 0007). */
export function testarComodosRepository(
  adaptador: string,
  criar: () => Promise<RepositorioDeTeste>,
) {
  describe(`ComodosRepository (${adaptador})`, () => {
    test("deve listar os Cômodos criados na Casa, e só os dela, com quem criou e quando", async () => {
      await using teste = await criar();
      const { ana, bruno } = await criarCasasVizinhas(teste);

      const cozinha = await ana.comodos.criar("Cozinha", ana.assinatura);
      await ana.comodos.criar("Lavanderia", ana.assinatura);
      await bruno.comodos.criar("Varanda", bruno.assinatura);

      const daAna = { id: ana.id, nome: "Ana Teste" };
      expect(cozinha).toEqual({
        id: expect.any(String),
        nome: "Cozinha",
        autoria: { criadoPor: daAna, criadoEm, alteradoPor: daAna, alteradoEm: criadoEm },
      });
      expect(porNome(await ana.comodos.todos())).toEqual(["Cozinha", "Lavanderia"]);
      expect(await ana.comodos.todos()).toContainEqual(cozinha);
      expect(porNome(await bruno.comodos.todos())).toEqual(["Varanda"]);
    });

    test("deve recusar o nome que a Casa já tem, sem diferenciar maiúsculas, e aceitá-lo em outra Casa", async () => {
      await using teste = await criar();
      const { ana, bruno } = await criarCasasVizinhas(teste);
      await ana.comodos.criar("Área de serviço", ana.assinatura);

      expect(await ana.comodos.criar("ÁREA DE SERVIÇO", ana.assinatura)).toBe("comodo-repetido");
      expect(await bruno.comodos.criar("área de serviço", bruno.assinatura)).toMatchObject({
        nome: "área de serviço",
      });

      expect(porNome(await ana.comodos.todos())).toEqual(["Área de serviço"]);
    });

    test("deve renomear o Cômodo, com quem renomeou por último, e aceitar trocar só as maiúsculas", async () => {
      await using teste = await criar();
      const { ana } = await criarCasasVizinhas(teste);
      const carlaId = await teste.criarUsuario("Carla Teste", "carla@exemplo.com");
      const cozinha = idDe(await ana.comodos.criar("cozinha", ana.assinatura));
      const depois = criadoEm.add({ hours: 26 });

      expect(await ana.comodos.renomear(cozinha, "Cozinha", ana.assinatura)).toMatchObject({
        nome: "Cozinha",
      });
      const copa = await ana.comodos.renomear(cozinha, "Copa", {
        por: { id: carlaId, nome: "Carla Teste" },
        em: depois,
      });

      const esperado = {
        id: cozinha,
        nome: "Copa",
        autoria: {
          criadoPor: { id: ana.id, nome: "Ana Teste" },
          criadoEm,
          alteradoPor: { id: carlaId, nome: "Carla Teste" },
          alteradoEm: depois,
        },
      };
      expect(copa).toEqual(esperado);
      expect(await ana.comodos.todos()).toEqual([esperado]);
    });

    test("deve recusar renomear para o nome de outro Cômodo da Casa, sem mudar nada", async () => {
      await using teste = await criar();
      const { ana } = await criarCasasVizinhas(teste);
      await ana.comodos.criar("Cozinha", ana.assinatura);
      const copa = idDe(await ana.comodos.criar("Copa", ana.assinatura));

      expect(await ana.comodos.renomear(copa, "COZINHA", ana.assinatura)).toBe("comodo-repetido");

      expect(porNome(await ana.comodos.todos())).toEqual(["Copa", "Cozinha"]);
    });

    test("deve deixar intocado o Cômodo de outra Casa ao renomear e remover", async () => {
      await using teste = await criar();
      const { ana, bruno } = await criarCasasVizinhas(teste);
      const cozinha = await ana.comodos.criar("Cozinha", ana.assinatura);

      expect(await bruno.comodos.renomear(idDe(cozinha), "Garagem", bruno.assinatura)).toBeNull();
      expect(await bruno.comodos.remover(idDe(cozinha))).toBe(false);

      expect(await ana.comodos.todos()).toEqual([cozinha]);
    });

    test("deve remover o Cômodo, que sai da lista", async () => {
      await using teste = await criar();
      const { ana } = await criarCasasVizinhas(teste);
      const cozinha = idDe(await ana.comodos.criar("Cozinha", ana.assinatura));
      await ana.comodos.criar("Lavanderia", ana.assinatura);

      expect(await ana.comodos.remover(cozinha)).toBe(true);

      expect(porNome(await ana.comodos.todos())).toEqual(["Lavanderia"]);
      expect(await ana.comodos.remover(cozinha)).toBe(false);
      expect(await ana.comodos.renomear(cozinha, "Copa", ana.assinatura)).toBeNull();
    });
  });
}
