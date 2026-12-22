import type { Papel } from "@gaveta/shared";
import { describe, expect, test } from "vitest";
import { createBancoEmMemoria } from "#/modules/casas/repository/banco-em-memoria.ts";
import { createCasasEmMemoria } from "#/modules/casas/repository/casas-em-memoria.ts";
import { makeListarMembros } from "#/modules/casas/use-cases/listar-membros.ts";

describe("listarMembros", () => {
  test("deve listar os Administradores primeiro, e cada grupo pelo nome, sem ligar para acentos e maiúsculas", async () => {
    const banco = createBancoEmMemoria();
    const membros: [string, Papel][] = [
      ["Bruno Teste", "membro"],
      ["Zélia Teste", "administrador"],
      ["ana Teste", "membro"],
      ["Álvaro Teste", "membro"],
      ["Carla Teste", "administrador"],
    ];
    for (const [nome, papel] of membros) {
      banco.usuarios.set(nome, { nome, email: "membro@exemplo.com" });
      banco.membros.push({ casaId: "casa-da-praia", usuarioId: nome, papel });
    }

    const listados = await makeListarMembros({ casas: createCasasEmMemoria(banco) })(
      "casa-da-praia",
    );

    expect(listados.map(({ nome, papel }) => [nome, papel])).toEqual([
      ["Carla Teste", "administrador"],
      ["Zélia Teste", "administrador"],
      ["Álvaro Teste", "membro"],
      ["ana Teste", "membro"],
      ["Bruno Teste", "membro"],
    ]);
  });
});
