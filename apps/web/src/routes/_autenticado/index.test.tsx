import type { RespostaSessao } from "@gaveta/shared";
import { screen } from "@testing-library/react";
import { HttpResponse, http } from "msw";
import { describe, expect, test } from "vitest";
import { apartamento, apiDeCasas, casaDaPraia } from "@/test/casas";
import { renderRoute } from "@/test/render-route";
import { server } from "@/test/server";

describe("início, em /", () => {
  test("deve levar para a tela de entrada quem não tem sessão", async () => {
    server.use(http.get("/api/auth/get-session", () => HttpResponse.json<RespostaSessao>(null)));

    renderRoute("/");

    expect(await screen.findByRole("heading", { name: "Entrar" })).toBeInTheDocument();
  });

  test("deve levar quem ainda não tem Casa a criar a primeira", async () => {
    apiDeCasas({ casas: [] });

    renderRoute("/");

    expect(await screen.findByRole("heading", { name: "Crie a sua Casa" })).toBeInTheDocument();
  });

  test("deve abrir na última Casa usada", async () => {
    apiDeCasas({ casas: [casaDaPraia, apartamento], ultimaCasaId: apartamento.id });

    renderRoute("/");

    expect(await screen.findByRole("heading", { name: "Painel" })).toBeInTheDocument();
    expect(screen.getByRole("button", { name: /Apartamento Centro/ })).toBeInTheDocument();
  });
});
