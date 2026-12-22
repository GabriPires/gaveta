import type { DadosDoBem, NovaCompra } from "@gaveta/shared";
import { describe, expect, test } from "vitest";
import type { Assinatura } from "#/autoria/autoria.ts";
import type { BensRepository } from "#/modules/bens/repository/bens-repository.ts";
import type { CasasRepository } from "#/modules/casas/repository/casas-repository.ts";
import type { ComodosRepository } from "#/modules/casas/repository/comodos-repository.ts";
import type { Compra, ComprasRepository } from "#/modules/compras/repository/compras-repository.ts";

export interface RepositorioDeTeste extends AsyncDisposable {
  repository: ComprasRepository;
  /** Os Bens, as Casas e os Cômodos sobre o mesmo banco. */
  bens: BensRepository;
  casas: CasasRepository;
  comodos: ComodosRepository;
  /** Cria um Usuário e devolve o id dele. */
  criarUsuario(nome: string, email: string): Promise<string>;
}

const criadoEm = Temporal.Instant.from("2026-03-10T12:00:00Z");

/** Um Bem só com o nome, sem Cômodo nem valor. */
export const bem = (nome: string, dados: Partial<DadosDoBem> = {}): DadosDoBem => ({
  nome,
  marca: null,
  modelo: null,
  numeroDeSerie: null,
  comodoId: null,
  valor: null,
  ...dados,
});

/** Uma Compra fictícia, em 10 vezes no cartão, com os Bens informados. */
export const compraCom = (...bens: DadosDoBem[]): NovaCompra => ({
  loja: "Loja Exemplo",
  data: "2026-03-07",
  valorTotal: 512_990,
  formaDePagamento: "cartao",
  parcelas: 10,
  bens,
});

/** Duas Casas de pessoas diferentes, cada uma com o seu Administrador e os seus registros. */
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
      casaId: casa.id,
      assinatura,
      compras: teste.repository.forCasa(casa.id),
      bens: teste.bens.forCasa(casa.id),
      comodos: teste.comodos.forCasa(casa.id),
    };
  };
  return {
    ana: await criar("Ana Teste", "ana@exemplo.com", "Casa da Praia"),
    bruno: await criar("Bruno Teste", "bruno@exemplo.com", "Apartamento"),
  };
}

/** O que foi gravado, falhando o teste se veio uma recusa. */
export function gravado<T extends object>(resultado: T | string | null): T {
  if (resultado === null || typeof resultado === "string") {
    throw new Error(`Esperava o registro gravado, e veio ${resultado}.`);
  }
  return resultado;
}

const nomes = (bens: { nome: string }[]) =>
  bens.map((b) => b.nome).toSorted((a, b) => a.localeCompare(b));

/** O id do Bem da Compra que tem esse nome. */
export function idDoBem(compra: Compra, nome: string): string {
  return gravado(compra.bens.find((b) => b.nome === nome) ?? null).id;
}

/** A suíte que todo adaptador das Compras passa (ADR 0007). */
export function testarComprasRepository(
  adaptador: string,
  criar: () => Promise<RepositorioDeTeste>,
) {
  describe(`ComprasRepository (${adaptador})`, () => {
    test("deve achar pelo id a Compra cadastrada, com os Bens e a autoria de quem cadastrou", async () => {
      await using teste = await criar();
      const { ana } = await criarCasasVizinhas(teste);
      const cozinha = gravado(await ana.comodos.criar("Cozinha", ana.assinatura)).id;

      const cadastrada = gravado(
        await ana.compras.cadastrar(
          compraCom(
            bem("Geladeira", { marca: "Frigel", comodoId: cozinha, valor: 349_900 }),
            bem("Aspirador"),
          ),
          ana.assinatura,
        ),
      );

      const autoria = {
        criadoPor: { id: ana.id, nome: "Ana Teste" },
        criadoEm,
        alteradoPor: { id: ana.id, nome: "Ana Teste" },
        alteradoEm: criadoEm,
      };
      expect(cadastrada).toEqual({
        id: expect.any(String),
        loja: "Loja Exemplo",
        data: "2026-03-07",
        valorTotal: 512_990,
        formaDePagamento: "cartao",
        parcelas: 10,
        bens: expect.arrayContaining([
          {
            id: expect.any(String),
            nome: "Geladeira",
            marca: "Frigel",
            modelo: null,
            numeroDeSerie: null,
            comodo: { id: cozinha, nome: "Cozinha" },
            valor: 349_900,
            autoria,
          },
          {
            id: expect.any(String),
            nome: "Aspirador",
            marca: null,
            modelo: null,
            numeroDeSerie: null,
            comodo: null,
            valor: null,
            autoria,
          },
        ]),
        autoria,
      });
      expect(cadastrada.bens).toHaveLength(2);
      expect(await ana.compras.porId(cadastrada.id)).toEqual(cadastrada);
    });

    test("deve mostrar em cada Bem a Compra em que ele veio, e nenhuma no Bem sem Compra", async () => {
      await using teste = await criar();
      const { ana } = await criarCasasVizinhas(teste);
      await ana.bens.cadastrar(bem("Furadeira"), ana.assinatura);
      const compra = gravado(
        await ana.compras.cadastrar(compraCom(bem("Geladeira"), bem("Fogão")), ana.assinatura),
      );

      const daCompra = { id: compra.id, loja: "Loja Exemplo", data: "2026-03-07" };
      const todos = await ana.bens.todos();
      expect(Object.fromEntries(todos.map((b) => [b.nome, b.compra]))).toEqual({
        Furadeira: null,
        Geladeira: daCompra,
        Fogão: daCompra,
      });
      expect(await ana.bens.porId(idDoBem(compra, "Fogão"))).toMatchObject({ compra: daCompra });
    });

    test("deve recusar a Compra inteira quando o Cômodo de um Bem é de outra Casa ou não existe", async () => {
      await using teste = await criar();
      const { ana, bruno } = await criarCasasVizinhas(teste);
      const varanda = gravado(await bruno.comodos.criar("Varanda", bruno.assinatura)).id;

      for (const comodoId of [varanda, "00000000-0000-4000-8000-000000000000"]) {
        expect(
          await ana.compras.cadastrar(
            compraCom(bem("Fogão"), bem("Rede", { comodoId })),
            ana.assinatura,
          ),
        ).toBe("comodo-nao-encontrado");
      }

      expect(await ana.bens.todos()).toEqual([]);
    });

    test("deve achar pelo id só as Compras da Casa", async () => {
      await using teste = await criar();
      const { ana, bruno } = await criarCasasVizinhas(teste);
      const compra = gravado(
        await ana.compras.cadastrar(compraCom(bem("Geladeira")), ana.assinatura),
      );

      expect(await bruno.compras.porId(compra.id)).toBeNull();
      expect(await bruno.bens.todos()).toEqual([]);
    });

    test("deve editar a Compra e os Bens de uma vez, com a autoria só do que mudou", async () => {
      await using teste = await criar();
      const { ana } = await criarCasasVizinhas(teste);
      const carla = {
        id: await teste.criarUsuario("Carla Teste", "carla@exemplo.com"),
        nome: "Carla Teste",
      };
      const cozinha = gravado(await ana.comodos.criar("Cozinha", ana.assinatura)).id;
      const geladeira = bem("Geladeira", { comodoId: cozinha, valor: 349_900 });
      const compra = gravado(
        await ana.compras.cadastrar(
          compraCom(geladeira, bem("Fogao"), bem("Garrafa")),
          ana.assinatura,
        ),
      );
      const em = criadoEm.add({ hours: 30 });

      const editada = gravado(
        await ana.compras.editar(
          compra.id,
          {
            loja: "Outra Loja",
            data: "2026-03-08",
            valorTotal: 600_000,
            formaDePagamento: "carne-ou-boleto",
            parcelas: 12,
            bens: [
              { ...geladeira, id: idDoBem(compra, "Geladeira") },
              { ...bem("Fogão", { marca: "Fornax" }), id: idDoBem(compra, "Fogao") },
              bem("Coifa", { comodoId: cozinha }),
            ],
            bensExcluidos: [idDoBem(compra, "Garrafa")],
          },
          { por: carla, em },
        ),
      );

      const daAna = {
        criadoPor: ana.assinatura.por,
        criadoEm,
        alteradoPor: ana.assinatura.por,
        alteradoEm: criadoEm,
      };
      const alteradaPelaCarla = { ...daAna, alteradoPor: carla, alteradoEm: em };
      const daCarla = { criadoPor: carla, criadoEm: em, alteradoPor: carla, alteradoEm: em };
      expect(editada).toMatchObject({
        id: compra.id,
        loja: "Outra Loja",
        data: "2026-03-08",
        valorTotal: 600_000,
        formaDePagamento: "carne-ou-boleto",
        parcelas: 12,
        autoria: alteradaPelaCarla,
      });
      expect(nomes(editada.bens)).toEqual(["Coifa", "Fogão", "Geladeira"]);
      expect(editada.bens).toEqual(
        expect.arrayContaining([
          compra.bens.find((b) => b.nome === "Geladeira"),
          expect.objectContaining({
            id: idDoBem(compra, "Fogao"),
            nome: "Fogão",
            marca: "Fornax",
            autoria: alteradaPelaCarla,
          }),
          expect.objectContaining({
            nome: "Coifa",
            comodo: { id: cozinha, nome: "Cozinha" },
            autoria: daCarla,
          }),
        ]),
      );
      expect(await ana.compras.porId(compra.id)).toEqual(editada);
      expect(await ana.bens.porId(idDoBem(compra, "Garrafa"))).toBeNull();
    });

    test("deve manter como estão os Bens da Compra que a edição não cita", async () => {
      await using teste = await criar();
      const { ana } = await criarCasasVizinhas(teste);
      const compra = gravado(
        await ana.compras.cadastrar(compraCom(bem("Geladeira"), bem("Fogão")), ana.assinatura),
      );

      const editada = await ana.compras.editar(
        compra.id,
        {
          ...compraCom(),
          loja: "Outra Loja",
          bens: [],
          bensExcluidos: [],
        },
        ana.assinatura,
      );

      expect(gravado(editada)).toMatchObject({ loja: "Outra Loja" });
      expect(gravado(editada).bens).toEqual(expect.arrayContaining(compra.bens));
      expect(gravado(editada).bens).toHaveLength(2);
    });

    test("deve recusar a edição que deixaria a Compra sem Bem, sem mudar nada", async () => {
      await using teste = await criar();
      const { ana } = await criarCasasVizinhas(teste);
      const compra = gravado(
        await ana.compras.cadastrar(compraCom(bem("Geladeira"), bem("Fogão")), ana.assinatura),
      );

      const recusa = await ana.compras.editar(
        compra.id,
        {
          ...compraCom(),
          loja: "Outra Loja",
          bensExcluidos: [idDoBem(compra, "Geladeira"), idDoBem(compra, "Fogão")],
        },
        ana.assinatura,
      );

      expect(recusa).toBe("compra-sem-bem");
      expect(await ana.compras.porId(compra.id)).toEqual(compra);
    });

    test("deve recusar editar com um Bem que não é da Compra, sem mudar nada", async () => {
      await using teste = await criar();
      const { ana, bruno } = await criarCasasVizinhas(teste);
      const compra = gravado(
        await ana.compras.cadastrar(compraCom(bem("Geladeira"), bem("Fogão")), ana.assinatura),
      );
      const furadeira = gravado(await ana.bens.cadastrar(bem("Furadeira"), ana.assinatura));
      const doBruno = gravado(await bruno.bens.cadastrar(bem("Televisão"), bruno.assinatura));
      const fogao = idDoBem(compra, "Fogão");

      for (const { id, bensExcluidos } of [
        { id: furadeira.id, bensExcluidos: [] },
        { id: doBruno.id, bensExcluidos: [] },
        { id: "00000000-0000-4000-8000-000000000000", bensExcluidos: [] },
        // O Bem que a própria edição exclui.
        { id: fogao, bensExcluidos: [fogao] },
      ]) {
        const recusa = await ana.compras.editar(
          compra.id,
          {
            ...compraCom(),
            loja: "Outra Loja",
            bens: [bem("Coifa"), { ...bem("Sucata"), id }],
            bensExcluidos,
          },
          ana.assinatura,
        );
        expect(recusa).toBe("bem-nao-encontrado");
      }

      expect(await ana.compras.porId(compra.id)).toEqual(compra);
      expect(await ana.bens.porId(furadeira.id)).toEqual(furadeira);
      expect(await bruno.bens.porId(doBruno.id)).toEqual(doBruno);
    });

    test("deve recusar editar com o Cômodo de outra Casa, sem mudar nada", async () => {
      await using teste = await criar();
      const { ana, bruno } = await criarCasasVizinhas(teste);
      const varanda = gravado(await bruno.comodos.criar("Varanda", bruno.assinatura)).id;
      const compra = gravado(
        await ana.compras.cadastrar(compraCom(bem("Geladeira"), bem("Fogão")), ana.assinatura),
      );

      const recusa = await ana.compras.editar(
        compra.id,
        {
          ...compraCom(),
          loja: "Outra Loja",
          bens: [{ ...bem("Rede", { comodoId: varanda }), id: idDoBem(compra, "Geladeira") }],
          bensExcluidos: [idDoBem(compra, "Fogão")],
        },
        ana.assinatura,
      );

      expect(recusa).toBe("comodo-nao-encontrado");
      expect(await ana.compras.porId(compra.id)).toEqual(compra);
    });

    test("deve deixar intocada a Compra de outra Casa ao editar", async () => {
      await using teste = await criar();
      const { ana, bruno } = await criarCasasVizinhas(teste);
      const compra = gravado(
        await ana.compras.cadastrar(compraCom(bem("Geladeira")), ana.assinatura),
      );

      const edicao = { ...compraCom(bem("Sucata")), bensExcluidos: [idDoBem(compra, "Geladeira")] };
      expect(await bruno.compras.editar(compra.id, edicao, bruno.assinatura)).toBeNull();

      expect(await ana.compras.porId(compra.id)).toEqual(compra);
      expect(await bruno.bens.todos()).toEqual([]);
    });

    test("deve excluir a Compra com os Bens dela, e só eles", async () => {
      await using teste = await criar();
      const { ana } = await criarCasasVizinhas(teste);
      const compra = gravado(
        await ana.compras.cadastrar(compraCom(bem("Geladeira"), bem("Fogão")), ana.assinatura),
      );
      const outra = gravado(await ana.compras.cadastrar(compraCom(bem("Sofá")), ana.assinatura));
      await ana.bens.cadastrar(bem("Furadeira"), ana.assinatura);
      const bensConfirmados = compra.bens.map((b) => b.id);

      expect(await ana.compras.excluir(compra.id, bensConfirmados)).toBe("excluida");

      expect(await ana.compras.porId(compra.id)).toBeNull();
      expect(nomes(await ana.bens.todos())).toEqual(["Furadeira", "Sofá"]);
      expect(await ana.compras.porId(outra.id)).toEqual(outra);
      expect(await ana.compras.excluir(compra.id, bensConfirmados)).toBe("nao-encontrada");
    });

    test("deve recusar excluir a Compra com um Bem que ninguém confirmou, sem excluir nada", async () => {
      await using teste = await criar();
      const { ana } = await criarCasasVizinhas(teste);
      const compra = gravado(
        await ana.compras.cadastrar(compraCom(bem("Geladeira"), bem("Fogão")), ana.assinatura),
      );

      expect(await ana.compras.excluir(compra.id, [idDoBem(compra, "Fogão")])).toBe(
        "bens-por-confirmar",
      );

      expect(await ana.compras.porId(compra.id)).toEqual(compra);
    });

    test("deve deixar intocada a Compra de outra Casa ao excluir", async () => {
      await using teste = await criar();
      const { ana, bruno } = await criarCasasVizinhas(teste);
      const compra = gravado(
        await ana.compras.cadastrar(compraCom(bem("Geladeira")), ana.assinatura),
      );

      expect(await bruno.compras.excluir(compra.id, [idDoBem(compra, "Geladeira")])).toBe(
        "nao-encontrada",
      );

      expect(await ana.compras.porId(compra.id)).toEqual(compra);
    });

    test("deve excluir um dos Bens da Compra, e recusar o último", async () => {
      await using teste = await criar();
      const { ana } = await criarCasasVizinhas(teste);
      const compra = gravado(
        await ana.compras.cadastrar(compraCom(bem("Geladeira"), bem("Fogão")), ana.assinatura),
      );

      expect(await ana.bens.excluir(idDoBem(compra, "Fogão"))).toBe("excluido");
      expect(await ana.bens.excluir(idDoBem(compra, "Geladeira"))).toBe("ultimo-da-compra");

      expect(nomes(gravado(await ana.compras.porId(compra.id)).bens)).toEqual(["Geladeira"]);
    });
  });
}
