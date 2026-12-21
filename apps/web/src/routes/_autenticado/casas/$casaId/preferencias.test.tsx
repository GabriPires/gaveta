import { screen } from "@testing-library/react";
import { HttpResponse, http } from "msw";
import { describe, expect, test } from "vitest";
import { apiDeCasas, casaDaPraia } from "@/test/casas";
import { renderRoute } from "@/test/render-route";
import { server } from "@/test/server";

const preferencias = `/casas/${casaDaPraia.id}/preferencias`;

/** A API da Ana na Casa da Praia, com a troca de senha que confere a senha atual. */
function apiDaTroca({ senhaAtual = "senha-de-teste-123" } = {}) {
  apiDeCasas();
  const pedidos: unknown[] = [];
  server.use(
    http.post("/api/auth/change-password", async ({ request }) => {
      const corpo = (await request.json()) as { currentPassword: string };
      pedidos.push(corpo);
      if (corpo.currentPassword !== senhaAtual) {
        return HttpResponse.json(
          { code: "INVALID_PASSWORD", message: "Invalid password" },
          { status: 400 },
        );
      }
      return HttpResponse.json({ token: "x", user: { email: "ana@exemplo.com" } });
    }),
  );
  return { pedidos };
}

async function trocarSenha(
  user: ReturnType<typeof renderRoute>["user"],
  { atual, nova, confirmacao = nova }: { atual: string; nova: string; confirmacao?: string },
) {
  await user.type(await screen.findByLabelText("Senha atual"), atual);
  await user.type(screen.getByLabelText("Nova senha"), nova);
  await user.type(screen.getByLabelText("Repita a nova senha"), confirmacao);
  await user.click(screen.getByRole("button", { name: "Trocar a senha" }));
}

describe("Preferências, em /casas/:casaId/preferencias", () => {
  test("deve chegar pelo pé da lateral e trocar a senha informando a atual", async () => {
    const { pedidos } = apiDaTroca();
    const { user } = renderRoute(`/casas/${casaDaPraia.id}`);

    await user.click(await screen.findByRole("link", { name: "Preferências" }));
    await screen.findByRole("heading", { name: "Preferências" });
    await trocarSenha(user, { atual: "senha-de-teste-123", nova: "nova-senha-de-teste-456" });

    expect(await screen.findByText("Senha trocada")).toBeInTheDocument();
    expect(
      screen.getByText("O Gaveta saiu dos outros aparelhos. Este continua conectado."),
    ).toBeInTheDocument();
    expect(pedidos).toEqual([
      { currentPassword: "senha-de-teste-123", newPassword: "nova-senha-de-teste-456" },
    ]);
  });

  test("deve chegar pelo menu do seletor de Casa, o caminho do celular", async () => {
    apiDaTroca();
    const { user } = renderRoute(`/casas/${casaDaPraia.id}`);

    await user.click(await screen.findByRole("button", { name: /Casa da Praia/ }));
    await user.click(await screen.findByRole("menuitem", { name: "Preferências" }));

    expect(await screen.findByRole("heading", { name: "Preferências" })).toBeInTheDocument();
    expect(screen.getByText("Ana Teste · ana@exemplo.com")).toBeInTheDocument();
  });

  test("deve dizer que a senha atual não confere, sem trocar", async () => {
    apiDaTroca();
    const { user } = renderRoute(preferencias);

    await trocarSenha(user, { atual: "senha-errada-123", nova: "nova-senha-de-teste-456" });

    expect(await screen.findByText("A senha atual não confere.")).toBeInTheDocument();
    expect(screen.getByLabelText("Senha atual")).toHaveFocus();
    expect(screen.queryByText("Senha trocada")).not.toBeInTheDocument();
  });

  test("deve pedir a mesma senha nova nos dois campos antes de chamar a API", async () => {
    const { pedidos } = apiDaTroca();
    const { user } = renderRoute(preferencias);

    await trocarSenha(user, {
      atual: "senha-de-teste-123",
      nova: "nova-senha-de-teste-456",
      confirmacao: "nova-senha-de-teste-789",
    });

    expect(await screen.findByText("Repita a mesma senha.")).toBeInTheDocument();
    expect(pedidos).toEqual([]);
  });

  test("deve pedir para entrar de novo quando a sessão terminou em outro aparelho", async () => {
    apiDeCasas();
    server.use(
      http.post("/api/auth/change-password", () =>
        HttpResponse.json({ code: "UNAUTHORIZED", message: "Unauthorized" }, { status: 401 }),
      ),
    );
    const { user } = renderRoute(preferencias);

    await trocarSenha(user, { atual: "senha-de-teste-123", nova: "nova-senha-de-teste-456" });

    expect(await screen.findByRole("alert")).toHaveTextContent(
      "A sua sessão terminou. Entre de novo para trocar a senha.",
    );
  });
});
