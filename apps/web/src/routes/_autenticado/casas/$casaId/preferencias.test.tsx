import {
  codigosDoAcesso,
  codigosDosMembros,
  type ExclusaoDoAcesso,
  type RespostaExclusaoDoAcesso,
  type RespostaSessao,
} from "@gaveta/shared";
import { screen, within } from "@testing-library/react";
import { HttpResponse, http } from "msw";
import { describe, expect, test } from "vitest";
import { apartamento, apiDeCasas, casaDaPraia, sessaoDaAna } from "@/test/casas";
import { apiDeConvites } from "@/test/convites";
import { apiDeMembros } from "@/test/membros";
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

type SaidaDaCasa = RespostaExclusaoDoAcesso["casas"][number];

const praiaSozinha: SaidaDaCasa = {
  id: casaDaPraia.id,
  nome: casaDaPraia.nome,
  situacao: "sozinho",
};
const praiaSemOutroAdministrador: SaidaDaCasa = {
  ...praiaSozinha,
  situacao: "ultimo-administrador",
};
const apartamentoLivre: SaidaDaCasa = {
  id: apartamento.id,
  nome: apartamento.nome,
  situacao: "livre",
};

/** A API da Ana excluindo o acesso, com o que acontece com cada Casa dela. */
function apiDaExclusao(casas: SaidaDaCasa[], { senha = "senha-de-teste-123" } = {}) {
  apiDeCasas();
  let sessao: RespostaSessao = sessaoDaAna;
  const estado = { casas };
  const pedidos: ExclusaoDoAcesso[] = [];
  const recusar = (code: string, status: number) =>
    HttpResponse.json({ code, message: code }, { status });
  server.use(
    http.get("/api/auth/get-session", () => HttpResponse.json(sessao)),
    http.get("/api/acesso/exclusao", () => HttpResponse.json(estado)),
    http.post("/api/auth/excluir-acesso", async ({ request }) => {
      const pedido = (await request.json()) as ExclusaoDoAcesso;
      pedidos.push(pedido);
      if (pedido.senha !== senha) return recusar("INVALID_PASSWORD", 400);
      if (estado.casas.some((casa) => casa.situacao === "ultimo-administrador")) {
        return recusar(codigosDosMembros.ultimoAdministrador, 409);
      }
      const sozinhas = estado.casas.filter((casa) => casa.situacao === "sozinho");
      if (!sozinhas.every((casa) => pedido.casasConfirmadas.includes(casa.id))) {
        return recusar(codigosDoAcesso.casasPorConfirmar, 409);
      }
      sessao = null;
      return HttpResponse.json({ success: true });
    }),
  );
  return { pedidos, estado };
}

/** Abre a conferência da exclusão do acesso, nas Preferências. */
async function abrirConferencia() {
  const { user } = renderRoute(preferencias);
  await user.click(await screen.findByRole("button", { name: "Excluir o acesso" }));
  const secao = screen.getByRole("region", { name: "Excluir o acesso" });
  return { user, secao: within(secao) };
}

describe("exclusão do acesso, em /casas/:casaId/preferencias", () => {
  test("deve excluir o acesso com a senha, depois de confirmada cada Casa que vai junto", async () => {
    const { pedidos } = apiDaExclusao([apartamentoLivre, praiaSozinha]);
    const { user, secao } = await abrirConferencia();

    const casas = await secao.findAllByRole("listitem");
    expect(casas.map((casa) => casa.textContent)).toEqual([
      expect.stringContaining("Apartamento CentroContinua com os outros Membros."),
      expect.stringContaining("Excluir também Casa da Praia"),
    ]);
    const excluir = secao.getByRole("button", { name: "Excluir o meu acesso" });
    expect(excluir).toBeDisabled();

    await user.click(secao.getByRole("checkbox", { name: /Excluir também Casa da Praia/ }));
    await user.type(secao.getByLabelText("A sua senha"), "senha-de-teste-123");
    await user.click(excluir);

    expect(await screen.findByRole("heading", { name: "Entrar" })).toBeInTheDocument();
    expect(screen.getByRole("status")).toHaveTextContent("O seu acesso foi excluído.");
    expect(pedidos).toEqual([{ senha: "senha-de-teste-123", casasConfirmadas: [casaDaPraia.id] }]);
  });

  test("deve levar aos Membros da Casa que ficaria sem Administrador, sem deixar excluir", async () => {
    apiDaExclusao([apartamentoLivre, praiaSemOutroAdministrador]);
    apiDeMembros();
    apiDeConvites();
    const { user, secao } = await abrirConferencia();

    expect(
      await secao.findByText(/Você é o único Administrador: torne outro Membro Administrador/),
    ).toBeInTheDocument();
    expect(secao.getByRole("button", { name: "Excluir o meu acesso" })).toBeDisabled();

    await user.click(secao.getByRole("link", { name: "Abrir os Membros de Casa da Praia" }));
    expect(await screen.findByRole("region", { name: "Membros" })).toBeInTheDocument();
  });

  test("deve dizer que a senha não confere, sem excluir", async () => {
    apiDaExclusao([apartamentoLivre]);
    const { user, secao } = await abrirConferencia();

    await user.type(await secao.findByLabelText("A sua senha"), "senha-errada-123");
    await user.click(secao.getByRole("button", { name: "Excluir o meu acesso" }));

    expect(await secao.findByText("A senha não confere.")).toBeInTheDocument();
    expect(secao.getByLabelText("A sua senha")).toHaveFocus();
    expect(screen.getByRole("heading", { name: "Preferências" })).toBeInTheDocument();
  });

  test("deve pedir a senha antes de chamar a API", async () => {
    const { pedidos } = apiDaExclusao([apartamentoLivre]);
    const { user, secao } = await abrirConferencia();

    await user.click(await secao.findByRole("button", { name: "Excluir o meu acesso" }));

    expect(await secao.findByText("Informe a sua senha.")).toBeInTheDocument();
    expect(pedidos).toEqual([]);
  });

  test("deve mostrar as Casas de novo quando elas mudaram com a tela aberta", async () => {
    const { estado } = apiDaExclusao([apartamentoLivre]);
    const { user, secao } = await abrirConferencia();
    await user.type(await secao.findByLabelText("A sua senha"), "senha-de-teste-123");

    // Os outros Membros saíram do Apartamento enquanto a tela estava aberta.
    estado.casas = [{ ...apartamentoLivre, situacao: "sozinho" }];
    await user.click(secao.getByRole("button", { name: "Excluir o meu acesso" }));

    expect(await secao.findByRole("alert")).toHaveTextContent(
      "As suas Casas mudaram. Confira a lista de novo.",
    );
    expect(
      secao.getByRole("checkbox", { name: /Excluir também Apartamento Centro/ }),
    ).not.toBeChecked();
    expect(secao.getByRole("button", { name: "Excluir o meu acesso" })).toBeDisabled();
  });

  test("deve fechar a conferência ao cancelar", async () => {
    apiDaExclusao([apartamentoLivre]);
    const { user, secao } = await abrirConferencia();

    await user.click(await secao.findByRole("button", { name: "Cancelar" }));

    expect(secao.queryByLabelText("A sua senha")).not.toBeInTheDocument();
    expect(secao.getByRole("button", { name: "Excluir o acesso" })).toBeInTheDocument();
  });
});
