import type { QueryClient } from "@tanstack/react-query";
import { vi } from "vitest";

const clientes = new Set<QueryClient>();

/** Põe o cliente de um teste entre os que `esperarPedidosPendentes` espera. */
export function acompanharPedidos(cliente: QueryClient) {
  clientes.add(cliente);
}

/**
 * Espera os pedidos que as telas do teste já dispararam. Sem isso, um pedido
 * atrasado chega à API simulada do teste seguinte, e é ele que falha.
 */
export async function esperarPedidosPendentes() {
  const abertos = [...clientes];
  clientes.clear();
  await vi.waitFor(
    () => {
      if (abertos.some((cliente) => cliente.isFetching() + cliente.isMutating() > 0)) {
        throw new Error("O teste acabou com um pedido à API ainda sem resposta.");
      }
    },
    { timeout: 4_000, interval: 5 },
  );
}
