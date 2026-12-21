import { screen } from "@testing-library/react";
import { HttpResponse, http } from "msw";
import { describe, expect, test } from "vitest";
import { renderRoute } from "@/test/render-route";
import { server } from "@/test/server";

/** A API de "Esqueci a senha": responde igual para qualquer e-mail, como a de verdade. */
function apiDeNovaSenha() {
  const pedidos: unknown[] = [];
  server.use(
    http.get("/api/auth/get-session", () => HttpResponse.json(null)),
    http.post("/api/auth/request-password-reset", async ({ request }) => {
      pedidos.push(await request.json());
      return HttpResponse.json({ status: true, message: "If this email exists…" });
    }),
  );
  return { pedidos };
}

describe("Esqueci a senha, em /esqueci-a-senha", () => {
  test("deve chegar pela entrada, mandar o link para o e-mail e pedir para conferir o e-mail", async () => {
    const { pedidos } = apiDeNovaSenha();
    const { user } = renderRoute("/entrar");

    await user.click(await screen.findByRole("link", { name: "Esqueci a senha" }));
    await screen.findByRole("heading", { name: "Esqueci a senha" });
    await user.type(screen.getByLabelText("E-mail"), "ana@exemplo.com");
    await user.click(screen.getByRole("button", { name: "Mandar o link" }));

    expect(
      await screen.findByRole("heading", { name: "Confira o seu e-mail" }),
    ).toBeInTheDocument();
    expect(screen.getByText(/Se houver um acesso com/)).toHaveTextContent("ana@exemplo.com");
    expect(pedidos).toEqual([{ email: "ana@exemplo.com" }]);
  });

  test("deve voltar ao pedido com o e-mail preenchido para mandar de novo", async () => {
    const { pedidos } = apiDeNovaSenha();
    const { user } = renderRoute("/esqueci-a-senha");
    await user.type(await screen.findByLabelText("E-mail"), "ana@exemplo.com");
    await user.click(screen.getByRole("button", { name: "Mandar o link" }));

    await user.click(await screen.findByRole("button", { name: "mande de novo" }));
    await user.click(await screen.findByRole("button", { name: "Mandar o link" }));

    expect(
      await screen.findByRole("heading", { name: "Confira o seu e-mail" }),
    ).toBeInTheDocument();
    expect(pedidos).toEqual([{ email: "ana@exemplo.com" }, { email: "ana@exemplo.com" }]);
  });

  test("deve avisar que os pedidos foram barrados por um tempo", async () => {
    server.use(
      http.get("/api/auth/get-session", () => HttpResponse.json(null)),
      http.post("/api/auth/request-password-reset", () =>
        HttpResponse.json({ message: "Too many requests." }, { status: 429 }),
      ),
    );
    const { user } = renderRoute("/esqueci-a-senha");

    await user.type(await screen.findByLabelText("E-mail"), "ana@exemplo.com");
    await user.click(screen.getByRole("button", { name: "Mandar o link" }));

    expect(await screen.findByRole("alert")).toHaveTextContent(
      "Muitos pedidos seguidos. Espere um minuto e tente de novo.",
    );
  });

  test("deve pedir um e-mail válido antes de chamar a API", async () => {
    const { pedidos } = apiDeNovaSenha();
    const { user } = renderRoute("/esqueci-a-senha");

    await user.type(await screen.findByLabelText("E-mail"), "ana.exemplo.com");
    await user.click(screen.getByRole("button", { name: "Mandar o link" }));

    expect(await screen.findByText("Informe um e-mail válido.")).toBeInTheDocument();
    expect(pedidos).toEqual([]);
  });
});
