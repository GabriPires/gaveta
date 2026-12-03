import type { RespostaSaude } from "@gaveta/shared";
import { screen } from "@testing-library/react";
import { HttpResponse, http } from "msw";
import { describe, expect, test } from "vitest";
import { renderRoute } from "@/test/render-route";
import { server } from "@/test/server";

describe("NotFoundPage", () => {
  test("deve avisar que a página não existe e levar de volta ao início", async () => {
    server.use(http.get("/api/saude", () => HttpResponse.json<RespostaSaude>({ banco: "ok" })));
    const { user } = renderRoute("/nao-existe");

    expect(
      await screen.findByRole("heading", { name: "Página não encontrada" }),
    ).toBeInTheDocument();
    await user.click(screen.getByRole("link", { name: "Voltar ao início" }));

    expect(await screen.findByText("API no ar")).toBeInTheDocument();
  });
});
