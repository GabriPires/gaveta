import { screen } from "@testing-library/react";
import { describe, expect, test } from "vitest";
import { apiDoLink, conviteDoLink, senhaDoBruno, tokenDoLink } from "@/test/convites";
import { renderRoute } from "@/test/render-route";

const link = `/convite?token=${tokenDoLink}`;

describe("link do Convite, em /convite", () => {
  test("deve mostrar quem convidou, para qual Casa e até quando o link vale", async () => {
    apiDoLink();

    renderRoute(link);

    expect(
      await screen.findByText("Ana Teste convidou você para a Casa “Casa da Praia” no Gaveta."),
    ).toBeInTheDocument();
    expect(screen.getByText("Vale até")).toBeInTheDocument();
    expect(screen.getByText("18 MAR 2026")).toBeInTheDocument();
  });

  test("deve criar o acesso pelo link, com o e-mail do Convite, e abrir a Casa", async () => {
    const pedidos = apiDoLink({ convite: { ...conviteDoLink, temAcesso: false } });
    const { user } = renderRoute(link);

    expect(await screen.findByRole("heading", { name: "Crie o seu acesso" })).toBeInTheDocument();
    expect(screen.getByLabelText("E-mail")).toHaveValue("bruno@exemplo.com");
    await user.type(screen.getByLabelText("Nome"), "Bruno Teste");
    await user.type(screen.getByLabelText("Senha"), senhaDoBruno);
    await user.click(screen.getByRole("button", { name: "Criar acesso e entrar na Casa" }));

    expect(await screen.findByRole("heading", { name: "Painel" })).toBeInTheDocument();
    expect(screen.getByRole("button", { name: /Casa da Praia/ })).toBeInTheDocument();
    expect(pedidos.cadastros).toEqual([
      {
        name: "Bruno Teste",
        email: "bruno@exemplo.com",
        password: senhaDoBruno,
        tokenDoConvite: tokenDoLink,
      },
    ]);
    expect(pedidos.aceites).toBe(1);
  });

  test("deve entrar com o acesso que já existe e aceitar o Convite", async () => {
    const pedidos = apiDoLink({ convite: { ...conviteDoLink, temAcesso: true } });
    const { user } = renderRoute(link);

    expect(await screen.findByRole("heading", { name: "Entre para aceitar" })).toBeInTheDocument();
    expect(screen.getByLabelText("E-mail")).toHaveValue("bruno@exemplo.com");
    await user.type(screen.getByLabelText("Senha"), senhaDoBruno);
    await user.click(screen.getByRole("button", { name: "Entrar e aceitar" }));

    expect(await screen.findByRole("heading", { name: "Painel" })).toBeInTheDocument();
    expect(screen.getByRole("button", { name: /Casa da Praia/ })).toBeInTheDocument();
    expect(pedidos.entradas).toEqual(["bruno@exemplo.com"]);
    expect(pedidos.aceites).toBe(1);
  });

  test("deve avisar a senha incorreta, sem aceitar o Convite", async () => {
    const pedidos = apiDoLink({ convite: { ...conviteDoLink, temAcesso: true } });
    const { user } = renderRoute(link);

    await user.type(await screen.findByLabelText("Senha"), "outra-senha");
    await user.click(screen.getByRole("button", { name: "Entrar e aceitar" }));

    expect(await screen.findByRole("alert")).toHaveTextContent("Senha incorreta.");
    expect(screen.getByRole("heading", { name: "Entre para aceitar" })).toBeInTheDocument();
    expect(pedidos.aceites).toBe(0);
  });

  test("deve aceitar o Convite com a sessão do e-mail convidado", async () => {
    const pedidos = apiDoLink({
      convite: { ...conviteDoLink, temAcesso: true },
      sessao: "bruno@exemplo.com",
    });
    const { user } = renderRoute(link);

    expect(await screen.findByText(/Você entrou como/)).toHaveTextContent(
      "Você entrou como bruno@exemplo.com.",
    );
    await user.click(screen.getByRole("button", { name: "Aceitar o Convite" }));

    expect(await screen.findByRole("heading", { name: "Painel" })).toBeInTheDocument();
    expect(pedidos.aceites).toBe(1);
  });

  test("deve pedir para sair a quem entrou com outro e-mail, e depois para entrar com o do Convite", async () => {
    const pedidos = apiDoLink({
      convite: { ...conviteDoLink, temAcesso: true },
      sessao: "carla@exemplo.com",
    });
    const { user } = renderRoute(link);

    expect(
      await screen.findByRole("heading", { name: "Entre com o e-mail do Convite" }),
    ).toBeInTheDocument();
    expect(screen.queryByRole("button", { name: "Aceitar o Convite" })).not.toBeInTheDocument();
    await user.click(screen.getByRole("button", { name: "Sair e entrar com bruno@exemplo.com" }));

    expect(await screen.findByRole("heading", { name: "Entre para aceitar" })).toBeInTheDocument();
    expect(pedidos.saidas).toBe(1);
  });

  test.each([
    ["expirado", "Este Convite expirou", /Peça a Ana Teste para reenviar/],
    ["cancelado", "Este Convite foi cancelado", /cancelou o Convite/],
    ["aceito", "Este Convite já foi aceito", /A Casa já está entre as suas/],
  ] as const)("deve avisar que o Convite %s não vale mais", async (situacao, titulo, texto) => {
    apiDoLink({ convite: { ...conviteDoLink, situacao } });

    renderRoute(link);

    expect(await screen.findByRole("heading", { name: titulo })).toBeInTheDocument();
    expect(screen.getByText(texto)).toBeInTheDocument();
    expect(screen.queryByLabelText("Senha")).not.toBeInTheDocument();
  });

  test.each([
    ["com um token que nenhum Convite tem", "/convite?token=token-de-um-link-antigo"],
    ["sem o token", "/convite"],
  ])("deve avisar que o link não vale, %s", async (_, endereco) => {
    apiDoLink();

    renderRoute(endereco);

    expect(await screen.findByRole("heading", { name: "Este link não vale" })).toBeInTheDocument();
    expect(screen.queryByLabelText("Senha")).not.toBeInTheDocument();
  });
});
