import type { RespostaSessao } from "@gaveta/shared";
import { screen } from "@testing-library/react";
import { HttpResponse, http } from "msw";
import { describe, expect, test } from "vitest";
import { apiDeCasas } from "@/test/casas";
import { renderRoute } from "@/test/render-route";
import { server } from "@/test/server";

const sessaoDaAna: RespostaSessao = {
  user: { id: "usuario-1", name: "Ana Teste", email: "ana@exemplo.com" },
};

/** A API com a sessão que existe enquanto a Ana está dentro, e as Casas dela. */
function apiComEntrada({ senha = "senha-de-teste-123" } = {}) {
  apiDeCasas();
  let sessao: RespostaSessao = null;
  const pedidos: unknown[] = [];
  server.use(
    http.get("/api/auth/get-session", () => HttpResponse.json(sessao)),
    http.post("/api/auth/sign-in/email", async ({ request }) => {
      const corpo = (await request.json()) as { email: string; password: string };
      pedidos.push(corpo);
      if (corpo.email !== "ana@exemplo.com" || corpo.password !== senha) {
        return HttpResponse.json(
          { code: "INVALID_EMAIL_OR_PASSWORD", message: "Invalid email or password" },
          { status: 401 },
        );
      }
      sessao = sessaoDaAna;
      return HttpResponse.json({ token: "x", user: sessaoDaAna?.user });
    }),
  );
  return { pedidos };
}

describe("tela de entrada, em /entrar", () => {
  test("deve entrar com e-mail e senha e voltar para a tela que pediu a entrada", async () => {
    const { pedidos } = apiComEntrada();
    const { user } = renderRoute("/");
    await screen.findByRole("heading", { name: "Entrar" });

    await user.type(screen.getByLabelText("E-mail"), "ana@exemplo.com");
    await user.type(screen.getByLabelText("Senha"), "senha-de-teste-123");
    await user.click(screen.getByRole("button", { name: "Entrar" }));

    expect(await screen.findByRole("heading", { name: "Painel" })).toBeInTheDocument();
    expect(screen.getByRole("button", { name: /Casa da Praia/ })).toBeInTheDocument();
    expect(pedidos).toEqual([{ email: "ana@exemplo.com", password: "senha-de-teste-123" }]);
  });

  test("deve dizer que o e-mail ou a senha estão incorretos", async () => {
    apiComEntrada();
    const { user } = renderRoute("/entrar");

    await user.type(await screen.findByLabelText("E-mail"), "ana@exemplo.com");
    await user.type(screen.getByLabelText("Senha"), "senha-errada-123");
    await user.click(screen.getByRole("button", { name: "Entrar" }));

    expect(await screen.findByRole("alert")).toHaveTextContent("E-mail ou senha incorretos.");
    expect(screen.getByRole("heading", { name: "Entrar" })).toBeInTheDocument();
  });

  test("deve pedir a confirmação do e-mail e dizer para onde foi o novo link", async () => {
    server.use(
      http.post("/api/auth/sign-in/email", () =>
        HttpResponse.json(
          { code: "EMAIL_NOT_VERIFIED", message: "Email not verified" },
          { status: 403 },
        ),
      ),
    );
    const { user } = renderRoute("/entrar");

    await user.type(await screen.findByLabelText("E-mail"), "ana@exemplo.com");
    await user.type(screen.getByLabelText("Senha"), "senha-de-teste-123");
    await user.click(screen.getByRole("button", { name: "Entrar" }));

    expect(await screen.findByRole("status")).toHaveTextContent(
      "Confirme o seu e-mail antes de entrar. Mandamos um novo link para ana@exemplo.com.",
    );
  });

  test("deve avisar que as tentativas foram barradas por um tempo", async () => {
    server.use(
      http.post("/api/auth/sign-in/email", () =>
        HttpResponse.json({ message: "Too many requests." }, { status: 429 }),
      ),
    );
    const { user } = renderRoute("/entrar");

    await user.type(await screen.findByLabelText("E-mail"), "ana@exemplo.com");
    await user.type(screen.getByLabelText("Senha"), "senha-de-teste-123");
    await user.click(screen.getByRole("button", { name: "Entrar" }));

    expect(await screen.findByRole("alert")).toHaveTextContent(
      "Muitas tentativas de entrar. Espere alguns minutos e tente de novo.",
    );
  });

  test("deve pedir o e-mail e a senha antes de chamar a API", async () => {
    const { pedidos } = apiComEntrada();
    const { user } = renderRoute("/entrar");

    await user.type(await screen.findByLabelText("E-mail"), "ana.exemplo.com");
    await user.click(screen.getByRole("button", { name: "Entrar" }));

    expect(await screen.findByText("Informe um e-mail válido.")).toBeInTheDocument();
    expect(screen.getByText("Informe a sua senha.")).toBeInTheDocument();
    expect(pedidos).toEqual([]);
  });
});
