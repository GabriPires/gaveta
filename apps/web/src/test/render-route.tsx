import { QueryClient } from "@tanstack/react-query";
import { createMemoryHistory } from "@tanstack/react-router";
import { render } from "@testing-library/react";
import { userEvent } from "@testing-library/user-event";
import { App } from "@/app";
import { createAppRouter } from "@/router";
import { acompanharPedidos } from "@/test/pedidos-pendentes";

/**
 * Abre o web no endereço `path`, com o roteador e as rotas de verdade. A API é a
 * do MSW: declare as respostas com `server.use(...)` antes de chamar.
 */
export function renderRoute(path: string) {
  // Sem novas tentativas: um erro da API aparece na hora, como o teste espera.
  const queryClient = new QueryClient({ defaultOptions: { queries: { retry: false } } });
  acompanharPedidos(queryClient);
  const router = createAppRouter({
    queryClient,
    history: createMemoryHistory({ initialEntries: [path] }),
  });
  const user = userEvent.setup();
  const view = render(<App router={router} queryClient={queryClient} />);
  return { ...view, user };
}
