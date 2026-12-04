import type { RespostaSessao } from "@gaveta/shared";
import { screen, waitFor } from "@testing-library/react";
import { HttpResponse, http } from "msw";
import { describe, expect, test } from "vitest";
import { apartamento, apiDeCasas, casaDaPraia, sessaoDaAna } from "@/test/casas";
import { renderRoute } from "@/test/render-route";
import { server } from "@/test/server";

describe("seletor de Casa, em /casas/:casaId", () => {
  test("deve mostrar as Casas do Usuário, com a aberta marcada e o papel em cada uma", async () => {
    apiDeCasas({ casas: [casaDaPraia, apartamento] });
    const { user } = renderRoute(`/casas/${casaDaPraia.id}`);

    await user.click(await screen.findByRole("button", { name: /Casa da Praia/ }));

    const casas = await screen.findAllByRole("menuitemradio");
    expect(casas.map((casa) => casa.textContent)).toEqual([
      "Casa da PraiaAdministrador",
      "Apartamento CentroMembro",
    ]);
    expect(screen.getByRole("menuitemradio", { name: /Casa da Praia/ })).toHaveAttribute(
      "aria-checked",
      "true",
    );
  });

  test("deve trocar de Casa e passar a mostrar só a escolhida, que vira a última usada", async () => {
    const pedidos = apiDeCasas({ casas: [casaDaPraia, apartamento] });
    const { user } = renderRoute(`/casas/${casaDaPraia.id}`);

    await user.click(await screen.findByRole("button", { name: /Casa da Praia/ }));
    await user.click(await screen.findByRole("menuitemradio", { name: /Apartamento Centro/ }));

    expect(await screen.findByRole("button", { name: /Apartamento Centro/ })).toBeInTheDocument();
    expect(screen.getByRole("main")).toHaveTextContent("Apartamento Centro");
    expect(screen.getByRole("main")).not.toHaveTextContent("Casa da Praia");
    await waitFor(() => expect(pedidos.usos).toEqual([casaDaPraia.id, apartamento.id]));
  });

  test("deve levar para criar outra Casa", async () => {
    apiDeCasas();
    const { user } = renderRoute(`/casas/${casaDaPraia.id}`);

    await user.click(await screen.findByRole("button", { name: /Casa da Praia/ }));
    await user.click(await screen.findByRole("menuitem", { name: "Nova Casa" }));

    expect(await screen.findByRole("heading", { name: "Nova Casa" })).toBeInTheDocument();
  });
});

describe("Casa, em /casas/:casaId", () => {
  test("deve guardar a Casa aberta como a última usada", async () => {
    const pedidos = apiDeCasas({ casas: [casaDaPraia, apartamento], ultimaCasaId: casaDaPraia.id });

    renderRoute(`/casas/${apartamento.id}`);

    expect(await screen.findByRole("heading", { name: "Painel" })).toBeInTheDocument();
    await waitFor(() => expect(pedidos.usos).toEqual([apartamento.id]));
  });

  test("deve mostrar o hoje da Casa, e não o de quem vê", async () => {
    apiDeCasas({ hoje: "2026-03-09" });

    renderRoute(`/casas/${casaDaPraia.id}`);

    expect(await screen.findAllByText("09 MAR 2026")).not.toHaveLength(0);
  });

  test("deve abrir na última Casa usada quem chega a uma Casa que não é dele", async () => {
    const pedidos = apiDeCasas({ casas: [casaDaPraia, apartamento], ultimaCasaId: apartamento.id });

    renderRoute("/casas/3c9e7d1a-2b4f-4e6a-8c0d-9f1e2a3b4c5d");

    expect(await screen.findByRole("button", { name: /Apartamento Centro/ })).toBeInTheDocument();
    await waitFor(() => expect(pedidos.usos).toEqual([apartamento.id]));
  });

  test("deve sair e voltar para a tela de entrada", async () => {
    apiDeCasas();
    let sessao: RespostaSessao = sessaoDaAna;
    server.use(
      http.get("/api/auth/get-session", () => HttpResponse.json(sessao)),
      http.post("/api/auth/sign-out", () => {
        sessao = null;
        return HttpResponse.json({ success: true });
      }),
    );
    const { user } = renderRoute(`/casas/${casaDaPraia.id}`);

    await user.click(await screen.findByRole("button", { name: "Sair" }));

    expect(await screen.findByRole("heading", { name: "Entrar" })).toBeInTheDocument();
    expect(sessao).toBeNull();
  });
});
