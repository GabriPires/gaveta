import { randomUUID } from "node:crypto";
import { describe, expect, test } from "vitest";
import type {
  CasaRepository,
  CasasRepository,
  NovaCasa,
} from "#/modules/casas/repository/casas-repository.ts";

export interface RepositorioDeTeste extends AsyncDisposable {
  repository: CasasRepository;
  /** Cria um Usuário que pode ser Membro de Casas, e devolve o id dele. */
  criarUsuario(nome: string, email?: string): Promise<string>;
  /** Põe o Usuário na Casa como Membro, como o aceite de um Convite faz. */
  adicionarMembro(casaId: string, usuarioId: string): Promise<void>;
}

const criadaEm = Temporal.Instant.from("2026-03-10T12:00:00Z");

function novaCasa(nome: string, administradorId: string): NovaCasa {
  return { nome, fuso: "America/Sao_Paulo", administradorId, criadaEm };
}

/** A Casa da Praia, com a Ana como Administrador e o Bruno como Membro. */
async function criarCasaComBruno(teste: RepositorioDeTeste) {
  const ana = await teste.criarUsuario("Ana Teste", "ana@exemplo.com");
  const bruno = await teste.criarUsuario("Bruno Teste", "bruno@exemplo.com");
  const { id: casaId } = await teste.repository.criar(novaCasa("Casa da Praia", ana));
  await teste.adicionarMembro(casaId, bruno);
  return { ana, bruno, casaId, casa: teste.repository.forCasa(casaId) };
}

/** O papel de cada Membro da Casa, pelo id. */
async function papeisDa(casa: CasaRepository) {
  return Object.fromEntries((await casa.membros()).map((m) => [m.usuarioId, m.papel]));
}

/** A suíte que todo adaptador das Casas passa (ADR 0007). */
export function testarCasasRepository(adaptador: string, criar: () => Promise<RepositorioDeTeste>) {
  describe(`CasasRepository (${adaptador})`, () => {
    test("deve dar a Casa criada a quem a criou, como Administrador", async () => {
      await using teste = await criar();
      const ana = await teste.criarUsuario("Ana Teste");

      const casa = await teste.repository.criar(novaCasa("Casa da Praia", ana));

      expect(casa).toEqual({
        id: expect.any(String),
        nome: "Casa da Praia",
        fuso: "America/Sao_Paulo",
      });
      expect(await teste.repository.forCasa(casa.id).doMembro(ana)).toEqual({
        ...casa,
        papel: "administrador",
      });
      expect((await teste.repository.doUsuario(ana)).casas).toEqual([
        { ...casa, papel: "administrador" },
      ]);
    });

    test("deve esconder a Casa de quem não é Membro dela", async () => {
      await using teste = await criar();
      const ana = await teste.criarUsuario("Ana Teste");
      const bruno = await teste.criarUsuario("Bruno Teste");
      const casaDaAna = await teste.repository.criar(novaCasa("Casa da Praia", ana));
      const casaDoBruno = await teste.repository.criar(novaCasa("Apartamento", bruno));

      expect(await teste.repository.forCasa(casaDaAna.id).doMembro(bruno)).toBeNull();
      expect((await teste.repository.doUsuario(bruno)).casas).toEqual([
        { ...casaDoBruno, papel: "administrador" },
      ]);
    });

    test("deve guardar a última Casa que o Usuário usou", async () => {
      await using teste = await criar();
      const ana = await teste.criarUsuario("Ana Teste");
      const praia = await teste.repository.criar(novaCasa("Casa da Praia", ana));
      const apartamento = await teste.repository.criar(novaCasa("Apartamento", ana));

      expect(await teste.repository.forCasa(praia.id).usar(ana)).toBe(true);
      expect((await teste.repository.doUsuario(ana)).ultimaCasaId).toBe(praia.id);

      expect(await teste.repository.forCasa(apartamento.id).usar(ana)).toBe(true);
      expect((await teste.repository.doUsuario(ana)).ultimaCasaId).toBe(apartamento.id);
    });

    test("deve recusar o uso de uma Casa por quem não é Membro dela, sem mudar nada", async () => {
      await using teste = await criar();
      const ana = await teste.criarUsuario("Ana Teste");
      const bruno = await teste.criarUsuario("Bruno Teste");
      const casaDaAna = await teste.repository.criar(novaCasa("Casa da Praia", ana));
      const casaDoBruno = await teste.repository.criar(novaCasa("Apartamento", bruno));
      await teste.repository.forCasa(casaDoBruno.id).usar(bruno);

      expect(await teste.repository.forCasa(casaDaAna.id).usar(bruno)).toBe(false);
      expect(await teste.repository.forCasa(randomUUID()).usar(bruno)).toBe(false);

      expect((await teste.repository.doUsuario(bruno)).ultimaCasaId).toBe(casaDoBruno.id);
      expect((await teste.repository.doUsuario(ana)).ultimaCasaId).toBeNull();
    });

    test("deve dar nada numa Casa que não existe", async () => {
      await using teste = await criar();
      const ana = await teste.criarUsuario("Ana Teste");

      expect(await teste.repository.forCasa(randomUUID()).doMembro(ana)).toBeNull();
      expect(await teste.repository.doUsuario(ana)).toEqual({ casas: [], ultimaCasaId: null });
      expect(await teste.repository.forCasa(randomUUID()).membros()).toEqual([]);
    });

    test("deve listar os Membros da Casa com o papel de cada um, e só os dela", async () => {
      await using teste = await criar();
      const { ana, bruno, casa } = await criarCasaComBruno(teste);
      const carla = await teste.criarUsuario("Carla Teste", "carla@exemplo.com");
      const daCarla = await teste.repository.criar(novaCasa("Apartamento", carla));

      const membros = await casa.membros();

      expect(membros).toHaveLength(2);
      expect(membros).toEqual(
        expect.arrayContaining([
          {
            usuarioId: ana,
            nome: "Ana Teste",
            email: "ana@exemplo.com",
            papel: "administrador",
          },
          { usuarioId: bruno, nome: "Bruno Teste", email: "bruno@exemplo.com", papel: "membro" },
        ]),
      );
      expect(await papeisDa(teste.repository.forCasa(daCarla.id))).toEqual({
        [carla]: "administrador",
      });
    });

    test("deve promover o Membro e, com outro Administrador na Casa, rebaixar o primeiro", async () => {
      await using teste = await criar();
      const { ana, bruno, casa } = await criarCasaComBruno(teste);

      expect(await casa.mudarPapel(bruno, "administrador")).toEqual({
        usuarioId: bruno,
        nome: "Bruno Teste",
        email: "bruno@exemplo.com",
        papel: "administrador",
      });
      expect(await casa.mudarPapel(ana, "membro")).toMatchObject({ papel: "membro" });

      expect(await papeisDa(casa)).toEqual({ [ana]: "membro", [bruno]: "administrador" });
      expect(await casa.doMembro(ana)).toMatchObject({ papel: "membro" });
    });

    test("deve recusar rebaixar o último Administrador, sem mudar nada", async () => {
      await using teste = await criar();
      const { ana, bruno, casa } = await criarCasaComBruno(teste);

      expect(await casa.mudarPapel(ana, "membro")).toBe("ultimo-administrador");
      expect(await casa.mudarPapel(ana, "administrador")).toMatchObject({ papel: "administrador" });

      expect(await papeisDa(casa)).toEqual({ [ana]: "administrador", [bruno]: "membro" });
    });

    test("deve tirar o Membro da Casa, que deixa de vê-la e perde a última Casa junto", async () => {
      await using teste = await criar();
      const { ana, bruno, casa } = await criarCasaComBruno(teste);
      await casa.usar(bruno);

      expect(await casa.removerMembro(bruno)).toBe("removido");

      expect(await papeisDa(casa)).toEqual({ [ana]: "administrador" });
      expect(await casa.doMembro(bruno)).toBeNull();
      expect(await teste.repository.doUsuario(bruno)).toEqual({ casas: [], ultimaCasaId: null });
      expect(await casa.removerMembro(bruno)).toBe("nao-encontrado");
    });

    test("deve recusar tirar o último Administrador, com ou sem outros Membros", async () => {
      await using teste = await criar();
      const { ana, bruno, casa } = await criarCasaComBruno(teste);

      expect(await casa.removerMembro(ana)).toBe("ultimo-administrador");
      await casa.removerMembro(bruno);
      expect(await casa.removerMembro(ana)).toBe("ultimo-administrador");

      expect(await papeisDa(casa)).toEqual({ [ana]: "administrador" });
    });

    test("deve manter um Administrador quando dois se rebaixam ou saem ao mesmo tempo", async () => {
      await using teste = await criar();
      const { ana, bruno, casa } = await criarCasaComBruno(teste);
      await casa.mudarPapel(bruno, "administrador");

      const respostas = await Promise.all([
        casa.mudarPapel(ana, "membro"),
        casa.removerMembro(bruno),
      ]);

      expect(respostas.filter((resposta) => resposta === "ultimo-administrador")).toHaveLength(1);
      expect(Object.values(await papeisDa(casa))).toContain("administrador");
    });

    test("deve deixar intocado o Membro de outra Casa ao mudar o papel e remover", async () => {
      await using teste = await criar();
      const { ana, bruno, casa } = await criarCasaComBruno(teste);
      const carla = await teste.criarUsuario("Carla Teste", "carla@exemplo.com");
      const daCarla = await teste.repository.criar(novaCasa("Apartamento", carla));
      const outra = teste.repository.forCasa(daCarla.id);

      expect(await outra.mudarPapel(bruno, "administrador")).toBeNull();
      expect(await outra.removerMembro(bruno)).toBe("nao-encontrado");

      expect(await papeisDa(casa)).toEqual({ [ana]: "administrador", [bruno]: "membro" });
    });

    test("deve trocar o nome e o fuso da Casa, sem mexer nas outras", async () => {
      await using teste = await criar();
      const { ana, bruno, casaId, casa } = await criarCasaComBruno(teste);
      const apartamento = await teste.repository.criar(novaCasa("Apartamento", ana));

      const editada = await casa.editar({ nome: "Casa do Mato", fuso: "America/Manaus" });

      const esperada = { id: casaId, nome: "Casa do Mato", fuso: "America/Manaus" };
      expect(editada).toEqual(esperada);
      expect(await casa.doMembro(bruno)).toEqual({ ...esperada, papel: "membro" });
      expect(await teste.repository.forCasa(apartamento.id).doMembro(ana)).toMatchObject({
        nome: "Apartamento",
        fuso: "America/Sao_Paulo",
      });
    });

    test("deve excluir a Casa com as participações nela, sem mexer nas outras", async () => {
      await using teste = await criar();
      const { ana, bruno, casa } = await criarCasaComBruno(teste);
      const apartamento = await teste.repository.criar(novaCasa("Apartamento", ana));
      await casa.usar(bruno);

      expect(await casa.excluir()).toBe(true);

      expect(await casa.doMembro(ana)).toBeNull();
      expect(await casa.membros()).toEqual([]);
      expect(await teste.repository.doUsuario(bruno)).toEqual({ casas: [], ultimaCasaId: null });
      expect((await teste.repository.doUsuario(ana)).casas.map((c) => c.id)).toEqual([
        apartamento.id,
      ]);
      expect(await casa.excluir()).toBe(false);
      expect(await casa.editar({ nome: "Casa do Mato", fuso: "America/Manaus" })).toBeNull();
    });

    test("deve excluir o Usuário, que sai das Casas com outros Membros e leva as confirmadas em que está sozinho", async () => {
      await using teste = await criar();
      const { ana, bruno, casaId, casa } = await criarCasaComBruno(teste);
      const sitio = await teste.repository.criar(novaCasa("Sítio", bruno));

      expect(
        await teste.repository.excluirUsuario({ usuarioId: bruno, casasConfirmadas: [sitio.id] }),
      ).toBe("excluido");

      expect(await papeisDa(casa)).toEqual({ [ana]: "administrador" });
      expect((await teste.repository.doUsuario(bruno)).casas).toEqual([]);
      expect(await teste.repository.forCasa(sitio.id).excluir()).toBe(false);
      expect(await teste.repository.forCasa(casaId).doMembro(ana)).not.toBeNull();
    });

    test("deve excluir o Usuário que não está em nenhuma Casa", async () => {
      await using teste = await criar();
      const ana = await teste.criarUsuario("Ana Teste");

      expect(await teste.repository.excluirUsuario({ usuarioId: ana, casasConfirmadas: [] })).toBe(
        "excluido",
      );
    });

    test("deve recusar excluir o Usuário, sem mudar nada, enquanto uma Casa a excluir não for confirmada", async () => {
      await using teste = await criar();
      const { ana, bruno, casa } = await criarCasaComBruno(teste);
      const sitio = await teste.repository.criar(novaCasa("Sítio", bruno));
      const garagem = await teste.repository.criar(novaCasa("Garagem", bruno));

      expect(
        await teste.repository.excluirUsuario({ usuarioId: bruno, casasConfirmadas: [sitio.id] }),
      ).toBe("casas-por-confirmar");

      expect(await papeisDa(casa)).toEqual({ [ana]: "administrador", [bruno]: "membro" });
      for (const { id } of [sitio, garagem]) {
        expect(await papeisDa(teste.repository.forCasa(id))).toEqual({ [bruno]: "administrador" });
      }
    });

    test("deve recusar excluir o último Administrador de uma Casa com outros Membros, sem mudar nada", async () => {
      await using teste = await criar();
      const { ana, bruno, casa } = await criarCasaComBruno(teste);
      const sitio = await teste.repository.criar(novaCasa("Sítio", ana));

      expect(
        await teste.repository.excluirUsuario({ usuarioId: ana, casasConfirmadas: [sitio.id] }),
      ).toBe("ultimo-administrador");

      expect(await papeisDa(casa)).toEqual({ [ana]: "administrador", [bruno]: "membro" });
      expect(await papeisDa(teste.repository.forCasa(sitio.id))).toEqual({
        [ana]: "administrador",
      });
    });

    test("deve deixar intocada a Casa de outra pessoa, mesmo confirmada ao excluir o Usuário", async () => {
      await using teste = await criar();
      const { ana, bruno, casaId, casa } = await criarCasaComBruno(teste);
      const carla = await teste.criarUsuario("Carla Teste", "carla@exemplo.com");

      expect(
        await teste.repository.excluirUsuario({ usuarioId: carla, casasConfirmadas: [casaId] }),
      ).toBe("excluido");

      expect(await papeisDa(casa)).toEqual({ [ana]: "administrador", [bruno]: "membro" });
    });
  });
}
