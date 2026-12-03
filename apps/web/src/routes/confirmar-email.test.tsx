import { screen } from "@testing-library/react";
import { HttpResponse, http } from "msw";
import { describe, expect, test } from "vitest";
import { renderRoute } from "@/test/render-route";
import { server } from "@/test/server";

describe("tela de confirmação do e-mail, em /confirmar-email", () => {
  test("deve confirmar o e-mail pelo token do link", async () => {
    const tokens: (string | null)[] = [];
    server.use(
      http.get("/api/auth/verify-email", ({ request }) => {
        tokens.push(new URL(request.url).searchParams.get("token"));
        return HttpResponse.json({ status: true, user: null });
      }),
    );

    renderRoute("/confirmar-email?token=token-de-teste");

    expect(await screen.findByText("E-mail confirmado")).toBeInTheDocument();
    expect(screen.getByRole("button", { name: "Abrir o Gaveta" })).toBeInTheDocument();
    expect(tokens).toEqual(["token-de-teste"]);
  });

  test("deve dizer que o link não vale mais quando a API recusa o token", async () => {
    server.use(
      http.get("/api/auth/verify-email", () =>
        HttpResponse.json({ code: "TOKEN_EXPIRED", message: "token expired" }, { status: 401 }),
      ),
    );

    renderRoute("/confirmar-email?token=token-vencido");

    expect(
      await screen.findByRole("heading", { name: "Este link não vale mais" }),
    ).toBeInTheDocument();
  });
});
