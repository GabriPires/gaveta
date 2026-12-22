import type { DadosDoBem } from "@gaveta/shared";
import { describe, expect, test } from "vitest";
import type { Assinatura } from "#/autoria/autoria.ts";
import type { BensRepository } from "#/modules/bens/repository/bens-repository.ts";
import type { CasasRepository } from "#/modules/casas/repository/casas-repository.ts";
import type { ComodosRepository } from "#/modules/casas/repository/comodos-repository.ts";

export interface RepositorioDeTeste extends AsyncDisposable {
  repository: BensRepository;
  /** As Casas e os Cômodos sobre o mesmo banco: todo Bem é de uma Casa, e pode ficar num Cômodo dela. */
  casas: CasasRepository;
  comodos: ComodosRepository;
  /** Cria um Usuário e devolve o id dele. */
  criarUsuario(nome: string, email: string): Promise<string>;
}

const criadoEm = Temporal.Instant.from("2026-03-10T12:00:00Z");

const semIdentificacao: Omit<DadosDoBem, "nome"> = {
  marca: null,
  modelo: null,
  numeroDeSerie: null,
  comodoId: null,
  valor: null,
};

/** Um Bem só com o nome, sem Cômodo. */
const bem = (nome: string, dados: Partial<DadosDoBem> = {}): DadosDoBem => ({
  ...semIdentificacao,
  nome,
  ...dados,
});

/** Duas Casas de pessoas diferentes, cada uma com o seu Administrador e os seus Bens e Cômodos. */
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
    return {
      id,
      assinatura,
      bens: teste.repository.forCasa(casa.id),
      comodos: teste.comodos.forCasa(casa.id),
    };
  };
  return {
    ana: await criar("Ana Teste", "ana@exemplo.com", "Casa da Praia"),
    bruno: await criar("Bruno Teste", "bruno@exemplo.com", "Apartamento"),
  };
}

/** O id do que foi gravado, falhando o teste se veio uma recusa. */
function idDe(gravado: { id: string } | string | null): string {
  if (gravado === null || typeof gravado === "string") {
    throw new Error(`Esperava o registro gravado, e veio ${gravado}.`);
  }
  return gravado.id;
}

const nomes = (bens: { nome: string }[]) =>
  bens.map((b) => b.nome).toSorted((a, b) => a.localeCompare(b));

/** A suíte que todo adaptador dos Bens passa (ADR 0007). */
export function testarBensRepository(adaptador: string, criar: () => Promise<RepositorioDeTeste>) {
  describe(`BensRepository (${adaptador})`, () => {
    test("deve achar pelo id o Bem cadastrado, com o Cômodo e a autoria de quem cadastrou", async () => {
      await using teste = await criar();
      const { ana } = await criarCasasVizinhas(teste);
      const cozinha = idDe(await ana.comodos.criar("Cozinha", ana.assinatura));

      const cadastrado = await ana.bens.cadastrar(
        {
          nome: "Geladeira",
          marca: "Frigel",
          modelo: "FX-400",
          numeroDeSerie: "SN-0001",
          comodoId: cozinha,
          valor: 349_900,
        },
        ana.assinatura,
      );

      expect(cadastrado).toEqual({
        id: expect.any(String),
        nome: "Geladeira",
        marca: "Frigel",
        modelo: "FX-400",
        numeroDeSerie: "SN-0001",
        comodo: { id: cozinha, nome: "Cozinha" },
        valor: 349_900,
        compra: null,
        autoria: {
          criadoPor: { id: ana.id, nome: "Ana Teste" },
          criadoEm,
          alteradoPor: { id: ana.id, nome: "Ana Teste" },
          alteradoEm: criadoEm,
        },
      });
      expect(await ana.bens.porId(idDe(cadastrado))).toEqual(cadastrado);
    });

    test("deve recusar cadastrar com o Cômodo de outra Casa ou que não existe", async () => {
      await using teste = await criar();
      const { ana, bruno } = await criarCasasVizinhas(teste);
      const varanda = idDe(await bruno.comodos.criar("Varanda", bruno.assinatura));

      expect(await ana.bens.cadastrar(bem("Rede", { comodoId: varanda }), ana.assinatura)).toBe(
        "comodo-nao-encontrado",
      );
      expect(
        await ana.bens.cadastrar(
          bem("Rede", { comodoId: "00000000-0000-4000-8000-000000000000" }),
          ana.assinatura,
        ),
      ).toBe("comodo-nao-encontrado");

      expect(await ana.bens.todos()).toEqual([]);
    });

    test("deve listar os Bens da Casa, e só os dela, e achar pelo id só os dela", async () => {
      await using teste = await criar();
      const { ana, bruno } = await criarCasasVizinhas(teste);
      const geladeira = await ana.bens.cadastrar(bem("Geladeira"), ana.assinatura);
      const fogao = await ana.bens.cadastrar(bem("Fogão"), ana.assinatura);
      const tv = await bruno.bens.cadastrar(bem("Televisão"), bruno.assinatura);

      expect(nomes(await ana.bens.todos())).toEqual(["Fogão", "Geladeira"]);
      expect(await ana.bens.todos()).toContainEqual(geladeira);
      expect(await ana.bens.todos()).toContainEqual(fogao);
      expect(nomes(await bruno.bens.todos())).toEqual(["Televisão"]);
      expect(await ana.bens.porId(idDe(tv))).toBeNull();
      expect(await bruno.bens.porId(idDe(geladeira))).toBeNull();
    });

    test("deve filtrar os Bens de um Cômodo, e os sem Cômodo", async () => {
      await using teste = await criar();
      const { ana, bruno } = await criarCasasVizinhas(teste);
      const cozinha = idDe(await ana.comodos.criar("Cozinha", ana.assinatura));
      const sala = idDe(await ana.comodos.criar("Sala", ana.assinatura));
      await ana.bens.cadastrar(bem("Geladeira", { comodoId: cozinha }), ana.assinatura);
      await ana.bens.cadastrar(bem("Fogão", { comodoId: cozinha }), ana.assinatura);
      await ana.bens.cadastrar(bem("Sofá", { comodoId: sala }), ana.assinatura);
      await ana.bens.cadastrar(bem("Furadeira"), ana.assinatura);
      await bruno.bens.cadastrar(bem("Televisão"), bruno.assinatura);

      expect(nomes(await ana.bens.todos({ comodo: cozinha }))).toEqual(["Fogão", "Geladeira"]);
      expect(nomes(await ana.bens.todos({ comodo: sala }))).toEqual(["Sofá"]);
      expect(nomes(await ana.bens.todos({ comodo: "nenhum" }))).toEqual(["Furadeira"]);
      expect(nomes(await ana.bens.todos({}))).toHaveLength(4);
      expect(await bruno.bens.todos({ comodo: cozinha })).toEqual([]);
    });

    test("deve editar trocando os dados e quem alterou por último, e manter quem criou", async () => {
      await using teste = await criar();
      const { ana } = await criarCasasVizinhas(teste);
      const carlaId = await teste.criarUsuario("Carla Teste", "carla@exemplo.com");
      const cozinha = idDe(await ana.comodos.criar("Cozinha", ana.assinatura));
      const lavanderia = idDe(await ana.comodos.criar("Lavanderia", ana.assinatura));
      const cadastrado = await ana.bens.cadastrar(
        bem("Geladeira", { marca: "Frigel", comodoId: cozinha, valor: 100 }),
        ana.assinatura,
      );
      const alteradoEm = criadoEm.add({ hours: 30 });

      const editado = await ana.bens.editar(
        idDe(cadastrado),
        bem("Freezer", { modelo: "FZ-1", numeroDeSerie: "SN-9", comodoId: lavanderia }),
        { por: { id: carlaId, nome: "Carla Teste" }, em: alteradoEm },
      );

      expect(editado).toEqual({
        id: idDe(cadastrado),
        nome: "Freezer",
        marca: null,
        modelo: "FZ-1",
        numeroDeSerie: "SN-9",
        comodo: { id: lavanderia, nome: "Lavanderia" },
        valor: null,
        compra: null,
        autoria: {
          criadoPor: { id: ana.id, nome: "Ana Teste" },
          criadoEm,
          alteradoPor: { id: carlaId, nome: "Carla Teste" },
          alteradoEm,
        },
      });
      expect(await ana.bens.porId(idDe(cadastrado))).toEqual(editado);
    });

    test("deve recusar editar com o Cômodo de outra Casa, sem mudar nada", async () => {
      await using teste = await criar();
      const { ana, bruno } = await criarCasasVizinhas(teste);
      const varanda = idDe(await bruno.comodos.criar("Varanda", bruno.assinatura));
      const cadastrado = await ana.bens.cadastrar(bem("Rede"), ana.assinatura);

      expect(
        await ana.bens.editar(idDe(cadastrado), bem("Rede", { comodoId: varanda }), {
          por: ana.assinatura.por,
          em: criadoEm.add({ hours: 1 }),
        }),
      ).toBe("comodo-nao-encontrado");

      expect(await ana.bens.porId(idDe(cadastrado))).toEqual(cadastrado);
    });

    test("deve deixar intocado o Bem de outra Casa ao editar e excluir", async () => {
      await using teste = await criar();
      const { ana, bruno } = await criarCasasVizinhas(teste);
      const geladeira = await ana.bens.cadastrar(bem("Geladeira"), ana.assinatura);

      expect(await bruno.bens.editar(idDe(geladeira), bem("Sucata"), bruno.assinatura)).toBeNull();
      expect(await bruno.bens.excluir(idDe(geladeira))).toBe("nao-encontrado");

      expect(await ana.bens.todos()).toEqual([geladeira]);
    });

    test("deve excluir o Bem, que some da lista e do id", async () => {
      await using teste = await criar();
      const { ana } = await criarCasasVizinhas(teste);
      const geladeira = await ana.bens.cadastrar(bem("Geladeira"), ana.assinatura);
      const fogao = await ana.bens.cadastrar(bem("Fogão"), ana.assinatura);

      expect(await ana.bens.excluir(idDe(geladeira))).toBe("excluido");

      expect(await ana.bens.todos()).toEqual([fogao]);
      expect(await ana.bens.porId(idDe(geladeira))).toBeNull();
      expect(await ana.bens.excluir(idDe(geladeira))).toBe("nao-encontrado");
      expect(await ana.bens.editar(idDe(geladeira), bem("Geladeira"), ana.assinatura)).toBeNull();
    });

    test("deve deixar sem Cômodo os Bens do Cômodo removido, com a mesma autoria", async () => {
      await using teste = await criar();
      const { ana } = await criarCasasVizinhas(teste);
      const cozinha = idDe(await ana.comodos.criar("Cozinha", ana.assinatura));
      const geladeira = await ana.bens.cadastrar(
        bem("Geladeira", { comodoId: cozinha }),
        ana.assinatura,
      );

      await ana.comodos.remover(cozinha);

      expect(await ana.bens.porId(idDe(geladeira))).toEqual({
        ...(geladeira as object),
        comodo: null,
      });
      expect(nomes(await ana.bens.todos({ comodo: "nenhum" }))).toEqual(["Geladeira"]);
    });
  });
}
