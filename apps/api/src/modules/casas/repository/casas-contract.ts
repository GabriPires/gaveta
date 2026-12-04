import { randomUUID } from "node:crypto";
import { describe, expect, test } from "vitest";
import type { CasasRepository, NovaCasa } from "#/modules/casas/repository/casas-repository.ts";

export interface RepositorioDeTeste extends AsyncDisposable {
  repository: CasasRepository;
  /** Cria um Usuário que pode ser Membro de Casas, e devolve o id dele. */
  criarUsuario(nome: string): Promise<string>;
}

const criadaEm = Temporal.Instant.from("2026-03-10T12:00:00Z");

function novaCasa(nome: string, administradorId: string): NovaCasa {
  return { nome, fuso: "America/Sao_Paulo", administradorId, criadaEm };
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
    });
  });
}
