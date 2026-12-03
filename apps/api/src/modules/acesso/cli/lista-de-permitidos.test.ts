import { describe, expect, test } from "vitest";
import { runListaDePermitidosCommand } from "#/modules/acesso/cli/lista-de-permitidos.ts";
import { createListaDePermitidosEmMemoria } from "#/modules/acesso/repository/lista-de-permitidos-em-memoria.ts";

function setup() {
  const listaDePermitidos = createListaDePermitidosEmMemoria();
  const saida: string[] = [];
  const erros: string[] = [];
  const output = {
    log: (linha: string) => saida.push(linha),
    error: (linha: string) => erros.push(linha),
  };
  const run = (...args: string[]) =>
    runListaDePermitidosCommand(args, { listaDePermitidos }, output);
  return { run, saida, erros };
}

describe("comando da Lista de permitidos", () => {
  test("deve adicionar o e-mail em minúsculas e listá-lo", async () => {
    const { run, saida } = setup();

    expect(await run("adicionar", " Ana@Exemplo.com ")).toBe(0);
    expect(await run("listar")).toBe(0);

    expect(saida).toEqual(["ana@exemplo.com entrou na Lista de permitidos.", "ana@exemplo.com"]);
  });

  test("deve avisar quando o e-mail já está na lista", async () => {
    const { run, saida } = setup();
    await run("adicionar", "ana@exemplo.com");

    expect(await run("adicionar", "ANA@exemplo.com")).toBe(0);

    expect(saida.at(-1)).toBe("ana@exemplo.com já estava na Lista de permitidos.");
  });

  test("deve recusar um e-mail inválido sem mexer na lista", async () => {
    const { run, saida, erros } = setup();

    expect(await run("adicionar", "ana.exemplo.com")).toBe(1);
    await run("listar");

    expect(erros).toEqual(["“ana.exemplo.com” não é um e-mail válido."]);
    expect(saida).toEqual(["A Lista de permitidos está vazia."]);
  });

  test("deve remover o e-mail da lista", async () => {
    const { run, saida } = setup();
    await run("adicionar", "ana@exemplo.com");
    await run("adicionar", "bruno@exemplo.com");

    expect(await run("remover", "Ana@Exemplo.com")).toBe(0);
    await run("listar");

    expect(saida.slice(-2)).toEqual([
      "ana@exemplo.com saiu da Lista de permitidos.",
      "bruno@exemplo.com",
    ]);
  });

  test("deve avisar quando o e-mail removido não estava na lista", async () => {
    const { run, saida } = setup();

    expect(await run("remover", "ana@exemplo.com")).toBe(0);

    expect(saida).toEqual(["ana@exemplo.com não estava na Lista de permitidos."]);
  });

  test("deve listar os e-mails em ordem alfabética", async () => {
    const { run, saida } = setup();
    await run("adicionar", "carla@exemplo.com");
    await run("adicionar", "ana@exemplo.com");
    saida.length = 0;

    await run("listar");

    expect(saida).toEqual(["ana@exemplo.com", "carla@exemplo.com"]);
  });

  test.each([[], ["apagar", "ana@exemplo.com"], ["adicionar"], ["listar", "ana@exemplo.com"]])(
    "deve mostrar o uso e falhar com os argumentos %j",
    async (...args: string[]) => {
      const { run, erros } = setup();

      expect(await run(...args)).toBe(1);

      expect(erros.join("\n")).toMatch(/^Uso: permitidos <comando>/);
    },
  );
});
