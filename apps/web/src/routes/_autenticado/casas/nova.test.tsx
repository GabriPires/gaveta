import type { RespostaSessao } from "@gaveta/shared";
import { screen } from "@testing-library/react";
import { HttpResponse, http } from "msw";
import { describe, expect, test } from "vitest";
import { apartamento, apiDeCasas, casaDaPraia, sessaoDaAna } from "@/test/casas";
import { renderRoute } from "@/test/render-route";
import { server } from "@/test/server";

describe("criar Casa, em /casas/nova", () => {
  test("deve criar a Casa pelo nome e abrir o Gaveta nela", async () => {
    const pedidos = apiDeCasas({ casas: [] });
    const { user } = renderRoute("/casas/nova");

    await user.type(await screen.findByLabelText("Nome da Casa"), "  Sítio Água Branca ");
    await user.click(screen.getByRole("button", { name: "Criar Casa" }));

    expect(await screen.findByRole("heading", { name: "Painel" })).toBeInTheDocument();
    expect(screen.getByRole("button", { name: /Sítio Água Branca/ })).toBeInTheDocument();
    expect(pedidos.criadas).toEqual([{ nome: "Sítio Água Branca" }]);
  });

  test("deve pedir o nome antes de chamar a API", async () => {
    const pedidos = apiDeCasas({ casas: [] });
    const { user } = renderRoute("/casas/nova");

    await user.type(await screen.findByLabelText("Nome da Casa"), "   ");
    await user.click(screen.getByRole("button", { name: "Criar Casa" }));

    expect(await screen.findByText("Informe o nome da Casa.")).toBeInTheDocument();
    expect(pedidos.criadas).toEqual([]);
  });

  test("deve avisar quando a API não cria a Casa", async () => {
    apiDeCasas({ casas: [] });
    server.use(http.post("/api/casas", () => HttpResponse.json({}, { status: 500 })));
    const { user } = renderRoute("/casas/nova");

    await user.type(await screen.findByLabelText("Nome da Casa"), "Casa da Praia");
    await user.click(screen.getByRole("button", { name: "Criar Casa" }));

    expect(await screen.findByRole("alert")).toHaveTextContent(
      "Não foi possível criar a Casa. Tente de novo.",
    );
  });

  test("deve deixar quem ainda não tem Casa sair, para entrar com outro e-mail", async () => {
    apiDeCasas({ casas: [] });
    let sessao: RespostaSessao = sessaoDaAna;
    server.use(
      http.get("/api/auth/get-session", () => HttpResponse.json(sessao)),
      http.post("/api/auth/sign-out", () => {
        sessao = null;
        return HttpResponse.json({ success: true });
      }),
    );
    const { user } = renderRoute("/casas/nova");

    expect(await screen.findByText(/Abra o link do Convite no seu e-mail/)).toBeInTheDocument();
    await user.click(screen.getByRole("button", { name: "Sair" }));

    expect(await screen.findByRole("heading", { name: "Entrar" })).toBeInTheDocument();
    expect(sessao).toBeNull();
  });

  test("deve deixar quem já tem Casa voltar para a última que usou", async () => {
    apiDeCasas({ casas: [casaDaPraia, apartamento], ultimaCasaId: apartamento.id });
    const { user } = renderRoute("/casas/nova");

    expect(await screen.findByRole("heading", { name: "Nova Casa" })).toBeInTheDocument();
    await user.click(screen.getByRole("link", { name: "Voltar para Apartamento Centro" }));

    expect(await screen.findByRole("heading", { name: "Painel" })).toBeInTheDocument();
    expect(screen.getByRole("button", { name: /Apartamento Centro/ })).toBeInTheDocument();
  });
});
