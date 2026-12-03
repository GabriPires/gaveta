import { codigosDoAcesso } from "@gaveta/shared";
import { screen } from "@testing-library/react";
import { HttpResponse, http } from "msw";
import { describe, expect, test } from "vitest";
import { renderRoute } from "@/test/render-route";
import { server } from "@/test/server";

function apiDeCadastro(resposta: () => Response) {
  const pedidos: unknown[] = [];
  server.use(
    http.post("/api/auth/sign-up/email", async ({ request }) => {
      pedidos.push(await request.json());
      return resposta();
    }),
  );
  return { pedidos };
}

describe("tela de cadastro, em /cadastro", () => {
  test("deve criar o acesso e pedir a confirmação do e-mail", async () => {
    const { pedidos } = apiDeCadastro(() =>
      HttpResponse.json({ token: null, user: { name: "Ana Teste", email: "ana@exemplo.com" } }),
    );
    const { user } = renderRoute("/cadastro");

    await user.type(await screen.findByLabelText("Nome"), "Ana Teste");
    await user.type(screen.getByLabelText("E-mail"), "Ana@Exemplo.com ");
    await user.type(screen.getByLabelText("Senha"), "senha-de-teste-123");
    await user.click(screen.getByRole("button", { name: "Criar acesso" }));

    expect(
      await screen.findByRole("heading", { name: "Confirme o seu e-mail" }),
    ).toBeInTheDocument();
    expect(screen.getByText("Ana@Exemplo.com")).toBeInTheDocument();
    expect(pedidos).toEqual([
      { name: "Ana Teste", email: "Ana@Exemplo.com", password: "senha-de-teste-123" },
    ]);
  });

  test("deve dizer que o cadastro é só por convite quando o e-mail não está autorizado", async () => {
    apiDeCadastro(() =>
      HttpResponse.json(
        {
          code: codigosDoAcesso.cadastroSoPorConvite,
          message: "O cadastro no Gaveta é só por convite.",
        },
        { status: 400 },
      ),
    );
    const { user } = renderRoute("/cadastro");

    await user.type(await screen.findByLabelText("Nome"), "Ana Teste");
    await user.type(screen.getByLabelText("E-mail"), "ana@exemplo.com");
    await user.type(screen.getByLabelText("Senha"), "senha-de-teste-123");
    await user.click(screen.getByRole("button", { name: "Criar acesso" }));

    expect(
      await screen.findByText(
        "Este e-mail não tem Convite. O cadastro no Gaveta é só por convite: peça um a quem administra a sua Casa.",
      ),
    ).toBeInTheDocument();
    expect(screen.getByLabelText("E-mail")).toHaveAttribute("aria-invalid", "true");
  });

  test("deve exigir uma senha de 8 caracteres ou mais antes de chamar a API", async () => {
    const { pedidos } = apiDeCadastro(() => HttpResponse.json({}));
    const { user } = renderRoute("/cadastro");

    await user.type(await screen.findByLabelText("Nome"), "Ana Teste");
    await user.type(screen.getByLabelText("E-mail"), "ana@exemplo.com");
    await user.type(screen.getByLabelText("Senha"), "curta");
    await user.click(screen.getByRole("button", { name: "Criar acesso" }));

    expect(
      await screen.findByText("A senha precisa ter 8 caracteres ou mais."),
    ).toBeInTheDocument();
    expect(pedidos).toEqual([]);
  });

  test("deve levar para a entrada quem já tem acesso", async () => {
    const { user } = renderRoute("/cadastro");

    await user.click(await screen.findByRole("link", { name: "Entrar" }));

    expect(await screen.findByRole("heading", { name: "Entrar" })).toBeInTheDocument();
  });
});
