import { describe, expect, test } from "vitest";
import type { Assinante } from "#/autoria/autoria.ts";
import type { CasasRepository } from "#/modules/casas/repository/casas-repository.ts";
import type {
  ConvitesRepository,
  EnvioDoConvite,
} from "#/modules/casas/repository/convites-repository.ts";

export interface RepositorioDeTeste extends AsyncDisposable {
  repository: ConvitesRepository;
  /** As Casas sobre o mesmo banco: os Convites criam Membros nelas. */
  casas: CasasRepository;
  /** Cria um Usuário e devolve o id dele. */
  criarUsuario(nome: string, email: string): Promise<string>;
  /** Apaga o Usuário, como a exclusão do acesso faz. */
  excluirUsuario(usuarioId: string): Promise<void>;
}

const enviadoEm = Temporal.Instant.from("2026-03-10T12:00:00Z");
const expiraEm = Temporal.Instant.from("2026-03-17T12:00:00Z");

function envio(tokenHash: string, convidadoPor: Assinante, quando = enviadoEm): EnvioDoConvite {
  return {
    tokenHash,
    convidadoPor,
    enviadoEm: quando,
    expiraEm: quando.add({ hours: 7 * 24 }),
  };
}

/** Um Usuário que pode convidar: o id e o nome dele. */
async function criarAssinante(
  teste: RepositorioDeTeste,
  nome: string,
  email: string,
): Promise<Assinante> {
  return { id: await teste.criarUsuario(nome, email), nome };
}

/** Uma Casa com o seu Administrador, o ponto de partida de cada teste. */
async function criarCasaDaAna(teste: RepositorioDeTeste) {
  const ana = await criarAssinante(teste, "Ana Teste", "ana@exemplo.com");
  const casa = await teste.casas.criar({
    nome: "Casa da Praia",
    fuso: "America/Sao_Paulo",
    administradorId: ana.id,
    criadaEm: enviadoEm,
  });
  return { ana, casaId: casa.id, convites: teste.repository.forCasa(casa.id) };
}

/** A suíte que todo adaptador dos Convites passa (ADR 0007). */
export function testarConvitesRepository(
  adaptador: string,
  criar: () => Promise<RepositorioDeTeste>,
) {
  describe(`ConvitesRepository (${adaptador})`, () => {
    test("deve achar pelo hash do token o Convite criado, com a Casa e quem convidou", async () => {
      await using teste = await criar();
      const { ana, casaId, convites } = await criarCasaDaAna(teste);

      const convite = await convites.criar("bruno@exemplo.com", envio("hash-1", ana));

      expect(convite).toEqual({
        id: expect.any(String),
        casaId,
        email: "bruno@exemplo.com",
        convidadoPor: ana,
        enviadoEm,
        expiraEm,
        aceitoEm: null,
        canceladoEm: null,
      });
      expect(await teste.repository.porToken("hash-1")).toEqual({
        ...(convite as object),
        nomeDaCasa: "Casa da Praia",
        temAcesso: false,
      });
      expect(await teste.repository.porToken("hash-2")).toBeNull();
    });

    test("deve dizer que o convidado já tem acesso quando há Usuário com o e-mail", async () => {
      await using teste = await criar();
      const { ana, convites } = await criarCasaDaAna(teste);
      await teste.criarUsuario("Bruno Teste", "bruno@exemplo.com");

      await convites.criar("bruno@exemplo.com", envio("hash-1", ana));

      expect(await teste.repository.porToken("hash-1")).toMatchObject({ temAcesso: true });
    });

    test("deve recusar um segundo Convite aberto para o mesmo e-mail na Casa", async () => {
      await using teste = await criar();
      const { ana, convites } = await criarCasaDaAna(teste);
      await convites.criar("bruno@exemplo.com", envio("hash-1", ana));

      expect(await convites.criar("bruno@exemplo.com", envio("hash-2", ana))).toBe(
        "convite-aberto",
      );

      expect(await teste.repository.porToken("hash-2")).toBeNull();
    });

    test("deve aceitar Convites para o mesmo e-mail em Casas diferentes", async () => {
      await using teste = await criar();
      const { ana, convites } = await criarCasaDaAna(teste);
      const apartamento = await teste.casas.criar({
        nome: "Apartamento",
        fuso: "America/Sao_Paulo",
        administradorId: ana.id,
        criadaEm: enviadoEm,
      });
      await convites.criar("bruno@exemplo.com", envio("hash-1", ana));

      const outro = await teste.repository
        .forCasa(apartamento.id)
        .criar("bruno@exemplo.com", envio("hash-2", ana));

      expect(outro).toMatchObject({ casaId: apartamento.id, email: "bruno@exemplo.com" });
    });

    test("deve recusar o e-mail de quem já é Membro da Casa", async () => {
      await using teste = await criar();
      const { ana, convites } = await criarCasaDaAna(teste);

      expect(await convites.criar("ana@exemplo.com", envio("hash-1", ana))).toBe("ja-e-membro");

      expect(await teste.repository.porToken("hash-1")).toBeNull();
    });

    test("deve listar só os Convites abertos da Casa, do envio mais recente ao mais antigo", async () => {
      await using teste = await criar();
      const { ana, convites } = await criarCasaDaAna(teste);
      const bruno = await criarAssinante(teste, "Bruno Teste", "bruno@exemplo.com");
      const casaDoBruno = await teste.casas.criar({
        nome: "Apartamento",
        fuso: "America/Sao_Paulo",
        administradorId: bruno.id,
        criadaEm: enviadoEm,
      });
      const carla = await convites.criar("carla@exemplo.com", envio("hash-1", ana));
      const davi = await convites.criar(
        "davi@exemplo.com",
        envio("hash-2", ana, enviadoEm.add({ hours: 1 })),
      );
      const cancelado = await convites.criar("elisa@exemplo.com", envio("hash-3", ana));
      await convites.cancelar((cancelado as { id: string }).id, enviadoEm);
      await teste.repository
        .forCasa(casaDoBruno.id)
        .criar("fabio@exemplo.com", envio("hash-4", bruno));

      expect(await convites.abertos()).toEqual([davi, carla]);
    });

    test("deve reenviar com um token e um prazo novos, e o link anterior deixa de valer", async () => {
      await using teste = await criar();
      const { ana, convites } = await criarCasaDaAna(teste);
      const carla = await criarAssinante(teste, "Carla Teste", "carla@exemplo.com");
      const convite = (await convites.criar("bruno@exemplo.com", envio("hash-1", ana))) as {
        id: string;
      };
      const depois = enviadoEm.add({ hours: 8 * 24 });

      const reenviado = await convites.reenviar(convite.id, envio("hash-2", carla, depois));

      expect(reenviado).toEqual({
        ...convite,
        convidadoPor: carla,
        enviadoEm: depois,
        expiraEm: depois.add({ hours: 7 * 24 }),
      });
      expect(await teste.repository.porToken("hash-1")).toBeNull();
      expect(await teste.repository.porToken("hash-2")).toMatchObject({
        convidadoPor: { nome: "Carla Teste" },
      });
      expect(await convites.abertos()).toEqual([reenviado]);
    });

    test("deve cancelar o Convite, que sai da lista e passa a mostrar quando foi cancelado", async () => {
      await using teste = await criar();
      const { ana, convites } = await criarCasaDaAna(teste);
      const convite = (await convites.criar("bruno@exemplo.com", envio("hash-1", ana))) as {
        id: string;
      };
      const canceladoEm = enviadoEm.add({ hours: 1 });

      expect(await convites.cancelar(convite.id, canceladoEm)).toBe(true);

      expect(await convites.abertos()).toEqual([]);
      expect(await teste.repository.porToken("hash-1")).toMatchObject({ canceladoEm });
      expect(await convites.cancelar(convite.id, canceladoEm)).toBe(false);
      expect(await convites.reenviar(convite.id, envio("hash-2", ana))).toBeNull();
      expect(await convites.criar("bruno@exemplo.com", envio("hash-3", ana))).toMatchObject({
        email: "bruno@exemplo.com",
      });
    });

    test("deve deixar intocado o Convite de outra Casa ao reenviar e cancelar", async () => {
      await using teste = await criar();
      const { ana, convites } = await criarCasaDaAna(teste);
      const bruno = await criarAssinante(teste, "Bruno Teste", "bruno@exemplo.com");
      const casaDoBruno = await teste.casas.criar({
        nome: "Apartamento",
        fuso: "America/Sao_Paulo",
        administradorId: bruno.id,
        criadaEm: enviadoEm,
      });
      const convite = (await convites.criar("carla@exemplo.com", envio("hash-1", ana))) as {
        id: string;
      };
      const doBruno = teste.repository.forCasa(casaDoBruno.id);

      expect(await doBruno.reenviar(convite.id, envio("hash-2", bruno))).toBeNull();
      expect(await doBruno.cancelar(convite.id, enviadoEm)).toBe(false);

      expect(await convites.abertos()).toEqual([convite]);
      expect(await teste.repository.porToken("hash-1")).toMatchObject({ canceladoEm: null });
    });

    test("deve fazer de quem aceita um Membro da Casa, e o Convite sai da lista", async () => {
      await using teste = await criar();
      const { ana, casaId, convites } = await criarCasaDaAna(teste);
      const bruno = await teste.criarUsuario("Bruno Teste", "bruno@exemplo.com");
      await convites.criar("bruno@exemplo.com", envio("hash-1", ana));
      const aceitoEm = enviadoEm.add({ hours: 1 });

      expect(await convites.aceitar("hash-1", bruno, aceitoEm)).toBe(true);

      expect(await teste.casas.forCasa(casaId).doMembro(bruno)).toMatchObject({
        nome: "Casa da Praia",
        papel: "membro",
      });
      expect(await convites.abertos()).toEqual([]);
      expect(await teste.repository.porToken("hash-1")).toMatchObject({ aceitoEm });
    });

    test("deve recusar aceitar o Convite expirado, cancelado, já aceito ou de outra Casa", async () => {
      await using teste = await criar();
      const { ana, casaId, convites } = await criarCasaDaAna(teste);
      const bruno = await teste.criarUsuario("Bruno Teste", "bruno@exemplo.com");
      const carla = await teste.criarUsuario("Carla Teste", "carla@exemplo.com");
      const casaDoBruno = await teste.casas.criar({
        nome: "Apartamento",
        fuso: "America/Sao_Paulo",
        administradorId: bruno,
        criadaEm: enviadoEm,
      });
      await convites.criar("carla@exemplo.com", envio("hash-1", ana));

      expect(await convites.aceitar("hash-1", carla, expiraEm)).toBe(false);
      expect(
        await teste.repository.forCasa(casaDoBruno.id).aceitar("hash-1", carla, enviadoEm),
      ).toBe(false);
      expect(await teste.casas.forCasa(casaId).doMembro(carla)).toBeNull();
      expect(await teste.casas.forCasa(casaDoBruno.id).doMembro(carla)).toBeNull();

      expect(await convites.aceitar("hash-1", carla, enviadoEm)).toBe(true);
      expect(await convites.aceitar("hash-1", carla, enviadoEm)).toBe(false);

      const cancelado = await convites.criar("davi@exemplo.com", envio("hash-2", ana));
      await convites.cancelar((cancelado as { id: string }).id, enviadoEm);
      expect(await convites.aceitar("hash-2", bruno, enviadoEm)).toBe(false);
      expect(await teste.casas.forCasa(casaId).doMembro(bruno)).toBeNull();
    });

    test("deve manter o papel de quem já era Membro ao aceitar", async () => {
      await using teste = await criar();
      const { ana, casaId, convites } = await criarCasaDaAna(teste);
      await convites.criar("bruno@exemplo.com", envio("hash-1", ana));

      expect(await convites.aceitar("hash-1", ana.id, enviadoEm)).toBe(true);

      expect(await teste.casas.forCasa(casaId).doMembro(ana.id)).toMatchObject({
        papel: "administrador",
      });
    });

    test("deve dizer se o e-mail tem, em alguma Casa, um Convite pendente", async () => {
      await using teste = await criar();
      const { ana, convites } = await criarCasaDaAna(teste);
      const bruno = await teste.criarUsuario("Bruno Teste", "bruno@exemplo.com");
      await convites.criar("bruno@exemplo.com", envio("hash-1", ana));
      const cancelado = await convites.criar("carla@exemplo.com", envio("hash-2", ana));
      await convites.cancelar((cancelado as { id: string }).id, enviadoEm);
      await convites.criar("davi@exemplo.com", envio("hash-3", ana));
      await convites.aceitar("hash-3", bruno, enviadoEm);

      const pendente = (email: string, agora = enviadoEm) =>
        teste.repository.temPendente(email, agora);

      expect(await pendente("bruno@exemplo.com")).toBe(true);
      expect(await pendente("bruno@exemplo.com", expiraEm.subtract({ seconds: 1 }))).toBe(true);
      expect(await pendente("bruno@exemplo.com", expiraEm)).toBe(false);
      expect(await pendente("carla@exemplo.com")).toBe(false);
      expect(await pendente("davi@exemplo.com")).toBe(false);
      expect(await pendente("elisa@exemplo.com")).toBe(false);
    });

    test("deve manter o Convite, com o nome de quem convidou, quando ele exclui o acesso", async () => {
      await using teste = await criar();
      const { convites } = await criarCasaDaAna(teste);
      const carla = await criarAssinante(teste, "Carla Teste", "carla@exemplo.com");
      await convites.criar("bruno@exemplo.com", envio("hash-1", carla));

      await teste.excluirUsuario(carla.id);

      const semAcesso = { convidadoPor: { id: null, nome: "Carla Teste" } };
      expect(await convites.abertos()).toMatchObject([
        { email: "bruno@exemplo.com", ...semAcesso },
      ]);
      expect(await teste.repository.porToken("hash-1")).toMatchObject(semAcesso);
    });
  });
}
