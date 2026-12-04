import type { RespostaSaude } from "@gaveta/shared";
import { screen } from "@testing-library/react";
import { HttpResponse, http } from "msw";
import { describe, expect, test } from "vitest";
import { renderRoute } from "@/test/render-route";
import { server } from "@/test/server";

describe("tela de saúde, em /saude", () => {
  test("deve mostrar que a API e o banco estão no ar", async () => {
    server.use(http.get("/api/saude", () => HttpResponse.json<RespostaSaude>({ banco: "ok" })));

    renderRoute("/saude");

    expect(await screen.findByText("API no ar")).toBeInTheDocument();
    expect(screen.getByText("Banco de dados no ar")).toBeInTheDocument();
  });

  test("deve mostrar que o banco está fora do ar quando a API responde 503", async () => {
    server.use(
      http.get("/api/saude", () =>
        HttpResponse.json<RespostaSaude>({ banco: "indisponivel" }, { status: 503 }),
      ),
    );

    renderRoute("/saude");

    expect(await screen.findByText("Banco de dados fora do ar")).toBeInTheDocument();
    expect(screen.getByText("API no ar")).toBeInTheDocument();
  });

  test("deve mostrar que a API está fora do ar quando ela não responde", async () => {
    server.use(http.get("/api/saude", () => HttpResponse.error()));

    renderRoute("/saude");

    expect(await screen.findByText("API fora do ar")).toBeInTheDocument();
    expect(screen.getByText("Banco de dados sem informação")).toBeInTheDocument();
  });
});
