import "@testing-library/jest-dom/vitest";
import { cleanup, configure } from "@testing-library/react";
import { afterAll, afterEach, beforeAll, beforeEach } from "vitest";
import { esperarPedidosPendentes } from "@/test/pedidos-pendentes";
import { server } from "@/test/server";
import { simularTela } from "@/test/tela";

// O jsdom não implementa a rolagem, que o roteador usa a cada navegação.
window.scrollTo = () => {};

// O primeiro teste de cada arquivo carrega a rota inteira, e o 1 s padrão não basta numa máquina
// lenta, como a do CI. Quem encontra o elemento antes não espera mais por isso.
configure({ asyncUtilTimeout: 4_000 });

beforeAll(() => server.listen({ onUnhandledFrame: "error" }));
beforeEach(simularTela);
afterEach(async () => {
  cleanup();
  try {
    await esperarPedidosPendentes();
  } finally {
    server.resetHandlers();
  }
});
afterAll(() => server.close());
