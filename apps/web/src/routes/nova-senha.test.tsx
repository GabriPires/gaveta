import { screen } from "@testing-library/react";
import { HttpResponse, http } from "msw";
import { describe, expect, test } from "vitest";
import { renderRoute } from "@/test/render-route";
import { server } from "@/test/server";

/** A API da nova senha: aceita só o token do link. */
function apiDaNovaSenha({ token = "token-de-teste" } = {}) {
  const pedidos: unknown[] = [];
  server.use(
    http.get("/api/auth/get-session", () => HttpResponse.json(null)),
    http.post("/api/auth/reset-password", async ({ request }) => {
      const corpo = (await request.json()) as { token: string; newPassword: string };
      pedidos.push(corpo);
      if (corpo.token !== token) {
        return HttpResponse.json(
          { code: "INVALID_TOKEN", message: "Invalid token" },
          { status: 400 },
        );
      }
      return HttpResponse.json({ status: true });
    }),
  );
  return { pedidos };
}

async function criarNovaSenha(
  user: ReturnType<typeof renderRoute>["user"],
  senha: string,
  confirmacao = senha,
) {
  await user.type(await screen.findByLabelText("Nova senha"), senha);
  await user.type(screen.getByLabelText("Repita a nova senha"), confirmacao);
  await user.click(screen.getByRole("button", { name: "Salvar a nova senha" }));
}

describe("nova senha, em /nova-senha", () => {
  test("deve criar a nova senha pelo token do link e levar para a entrada", async () => {
    const { pedidos } = apiDaNovaSenha();
    const { user } = renderRoute("/nova-senha?token=token-de-teste");

    await criarNovaSenha(user, "nova-senha-de-teste-456");

    expect(await screen.findByRole("heading", { name: "Tudo certo" })).toBeInTheDocument();
    expect(screen.getByText("Senha nova")).toBeInTheDocument();
    expect(pedidos).toEqual([{ token: "token-de-teste", newPassword: "nova-senha-de-teste-456" }]);
    await user.click(screen.getByRole("link", { name: "Entrar" }));
    expect(await screen.findByRole("heading", { name: "Entrar" })).toBeInTheDocument();
  });

  test("deve dizer que o link não vale mais quando a API recusa o token, e levar a pedir outro", async () => {
    apiDaNovaSenha({ token: "outro-token" });
    const { user } = renderRoute("/nova-senha?token=token-vencido");

    await criarNovaSenha(user, "nova-senha-de-teste-456");

    expect(
      await screen.findByRole("heading", { name: "Este link não vale mais" }),
    ).toBeInTheDocument();
    await user.click(screen.getByRole("link", { name: "Pedir outro link" }));
    expect(await screen.findByRole("heading", { name: "Esqueci a senha" })).toBeInTheDocument();
  });

  test("deve dizer que o link não vale mais quando ele chega sem o token", async () => {
    apiDaNovaSenha();

    renderRoute("/nova-senha");

    expect(
      await screen.findByRole("heading", { name: "Este link não vale mais" }),
    ).toBeInTheDocument();
  });

  test("deve pedir a mesma senha nos dois campos antes de chamar a API", async () => {
    const { pedidos } = apiDaNovaSenha();
    const { user } = renderRoute("/nova-senha?token=token-de-teste");

    await criarNovaSenha(user, "nova-senha-de-teste-456", "nova-senha-de-teste-789");

    expect(await screen.findByText("Repita a mesma senha.")).toBeInTheDocument();
    expect(pedidos).toEqual([]);
  });

  test("deve pedir 8 caracteres ou mais antes de chamar a API", async () => {
    const { pedidos } = apiDaNovaSenha();
    const { user } = renderRoute("/nova-senha?token=token-de-teste");

    await criarNovaSenha(user, "curta");

    expect(
      await screen.findByText("A senha precisa ter 8 caracteres ou mais."),
    ).toBeInTheDocument();
    expect(pedidos).toEqual([]);
  });
});
