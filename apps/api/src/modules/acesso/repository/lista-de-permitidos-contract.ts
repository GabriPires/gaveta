import { describe, expect, test } from "vitest";
import type { ListaDePermitidosRepository } from "#/modules/acesso/repository/lista-de-permitidos-repository.ts";

export interface RepositorioDeTeste extends AsyncDisposable {
  repository: ListaDePermitidosRepository;
}

/** A suíte que todo adaptador da Lista de permitidos passa (ADR 0007). */
export function testarListaDePermitidosRepository(
  adaptador: string,
  criar: () => Promise<RepositorioDeTeste>,
) {
  describe(`ListaDePermitidosRepository (${adaptador})`, () => {
    test("deve conter o e-mail adicionado", async () => {
      await using teste = await criar();

      expect(await teste.repository.adicionar("ana@exemplo.com")).toBe(true);

      expect(await teste.repository.contem("ana@exemplo.com")).toBe(true);
      expect(await teste.repository.contem("bruno@exemplo.com")).toBe(false);
    });

    test("deve ignorar o e-mail que já está na lista", async () => {
      await using teste = await criar();
      await teste.repository.adicionar("ana@exemplo.com");

      expect(await teste.repository.adicionar("ana@exemplo.com")).toBe(false);

      expect(await teste.repository.listar()).toEqual(["ana@exemplo.com"]);
    });

    test("deve listar os e-mails em ordem alfabética", async () => {
      await using teste = await criar();
      await teste.repository.adicionar("carla@exemplo.com");
      await teste.repository.adicionar("ana@exemplo.com");
      await teste.repository.adicionar("bruno@exemplo.com");

      expect(await teste.repository.listar()).toEqual([
        "ana@exemplo.com",
        "bruno@exemplo.com",
        "carla@exemplo.com",
      ]);
    });

    test("deve tirar da lista o e-mail removido", async () => {
      await using teste = await criar();
      await teste.repository.adicionar("ana@exemplo.com");
      await teste.repository.adicionar("bruno@exemplo.com");

      expect(await teste.repository.remover("ana@exemplo.com")).toBe(true);

      expect(await teste.repository.contem("ana@exemplo.com")).toBe(false);
      expect(await teste.repository.listar()).toEqual(["bruno@exemplo.com"]);
    });

    test("deve avisar quando o e-mail removido não estava na lista", async () => {
      await using teste = await criar();

      expect(await teste.repository.remover("ana@exemplo.com")).toBe(false);
    });
  });
}
