import type { RespostaSessao } from "@gaveta/shared";
import { screen } from "@testing-library/react";
import { HttpResponse, http } from "msw";
import { describe, expect, test } from "vitest";
import { renderRoute } from "@/test/render-route";
import { server } from "@/test/server";

describe("início, em /", () => {
  test("deve levar para a tela de entrada quem não tem sessão", async () => {
    server.use(http.get("/api/auth/get-session", () => HttpResponse.json<RespostaSessao>(null)));

    renderRoute("/");

    expect(await screen.findByRole("heading", { name: "Entrar" })).toBeInTheDocument();
  });
});

describe("sair, em /", () => {
  test("deve encerrar a sessão e voltar para a tela de entrada", async () => {
    let sessao: RespostaSessao = {
      user: { id: "usuario-1", name: "Ana Teste", email: "ana@exemplo.com" },
    };
    server.use(
      http.get("/api/auth/get-session", () => HttpResponse.json(sessao)),
      http.post("/api/auth/sign-out", () => {
        sessao = null;
        return HttpResponse.json({ success: true });
      }),
    );
    const { user } = renderRoute("/");

    await user.click(await screen.findByRole("button", { name: "Sair" }));

    expect(await screen.findByRole("heading", { name: "Entrar" })).toBeInTheDocument();
    expect(sessao).toBeNull();
  });
});
