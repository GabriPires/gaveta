import { codigosDosMembros } from "@gaveta/shared";
import { screen, waitFor, within } from "@testing-library/react";
import { HttpResponse, http } from "msw";
import { describe, expect, test } from "vitest";
import { type ApiDeCasasOptions, apartamento, apiDeCasas, casaDaPraia } from "@/test/casas";
import { apiDeConvites, conviteDoBruno } from "@/test/convites";
import { type ApiDeMembrosOptions, ana, apiDeMembros, bruno, carla } from "@/test/membros";
import { renderRoute } from "@/test/render-route";
import { server } from "@/test/server";

const daPraia = `/casas/${casaDaPraia.id}/administracao`;
const doApartamento = `/casas/${apartamento.id}/administracao`;

/** A API da Ana, que administra a Casa da Praia com o Bruno e a Carla de Membros. */
function apiDaCasa({
  casas: opcoes,
  ...membros
}: { casas?: ApiDeCasasOptions } & Omit<ApiDeMembrosOptions, "casas"> = {}) {
  const casas = apiDeCasas(opcoes);
  const convites = apiDeConvites({ convites: [{ ...conviteDoBruno, email: "diego@exemplo.com" }] });
  return { casas, convites, ...apiDeMembros({ casas, ...membros }) };
}

async function secao(nome: string) {
  return within(await screen.findByRole("region", { name: nome }));
}

/** A linha de um Membro na lista. */
async function linhaDe(nome: string) {
  const linhas = await (await secao("Membros")).findAllByRole("listitem");
  const linha = linhas.find((item) => item.textContent?.includes(nome));
  if (!linha) throw new Error(`Nenhum Membro com o nome ${nome}`);
  return linha;
}

/** Escolhe uma ação no menu de um Membro. */
async function escolher(user: ReturnType<typeof renderRoute>["user"], nome: string, acao: string) {
  await user.click(await screen.findByRole("button", { name: `Ações de ${nome}` }));
  await user.click(await screen.findByRole("menuitem", { name: acao }));
}

describe("Membros, em /casas/:casaId/administracao", () => {
  test("deve mostrar o papel de cada Membro, e os Convites que esperam resposta", async () => {
    apiDaCasa();
    renderRoute(daPraia);

    expect(await linhaDe("Ana Teste")).toHaveTextContent(/\(você\).*Administrador/);
    expect(await linhaDe("Bruno Teste")).toHaveTextContent(/bruno@exemplo\.com.*Membro/);
    expect(await linhaDe("Carla Teste")).toHaveTextContent(/carla@exemplo\.com.*Membro/);
    expect(await linhaDe("diego@exemplo.com")).toHaveTextContent("Convite esperando resposta");
  });

  test("deve chegar pela lateral e, no celular, pelo menu do seletor de Casa", async () => {
    apiDaCasa();
    const { user } = renderRoute(`/casas/${casaDaPraia.id}`);

    const secoes = await screen.findByRole("navigation", { name: "Seções" });
    await user.click(within(secoes).getByRole("link", { name: "Casa" }));
    expect(
      await screen.findByRole("heading", { level: 1, name: "Casa da Praia" }),
    ).toBeInTheDocument();

    await user.click(within(secoes).getByRole("link", { name: "Painel" }));
    await screen.findByRole("heading", { name: "Painel" });
    await user.click(screen.getByRole("button", { name: /Casa da Praia/ }));
    await user.click(await screen.findByRole("menuitem", { name: "Casa" }));
    expect(
      await screen.findByRole("heading", { level: 1, name: "Casa da Praia" }),
    ).toBeInTheDocument();
  });

  test("deve abrir os Convites para convidar e para ver o que espera resposta", async () => {
    apiDaCasa();
    const { user } = renderRoute(daPraia);

    await user.click(await screen.findByRole("link", { name: "Convidar" }));
    expect(await screen.findByRole("button", { name: "Enviar Convite" })).toBeInTheDocument();

    const secoes = screen.getByRole("navigation", { name: "Seções" });
    await user.click(within(secoes).getByRole("link", { name: "Casa" }));
    await user.click(await screen.findByRole("link", { name: "Ver Convite de diego@exemplo.com" }));
    expect(await screen.findByRole("button", { name: "Reenviar o link" })).toBeInTheDocument();
  });

  test("deve promover um Membro a Administrador e rebaixá-lo de volta", async () => {
    const { pedidos } = apiDaCasa();
    const { user } = renderRoute(daPraia);

    await escolher(user, "Bruno Teste", "Tornar Administrador");
    expect(await screen.findByText("Bruno Teste agora é Administrador.")).toBeInTheDocument();
    expect(await linhaDe("Bruno Teste")).toHaveTextContent(/Administrador/);

    await escolher(user, "Bruno Teste", "Tornar Membro");
    expect(await screen.findByText("Bruno Teste agora é Membro.")).toBeInTheDocument();
    expect(await linhaDe("Bruno Teste")).not.toHaveTextContent(/Administrador/);
    expect(pedidos.papeis).toEqual([
      [bruno.usuarioId, "administrador"],
      [bruno.usuarioId, "membro"],
    ]);
  });

  test("deve remover um Membro depois de confirmar", async () => {
    const { pedidos } = apiDaCasa();
    const { user } = renderRoute(daPraia);

    await escolher(user, "Bruno Teste", "Remover da Casa");
    const linha = within(await linhaDe("Bruno Teste"));
    expect(linha.getByText(/continuam nela/)).toBeInTheDocument();
    expect(pedidos.removidos).toEqual([]);
    await user.click(linha.getByRole("button", { name: "Remover" }));

    expect(await screen.findByRole("status")).toHaveTextContent(
      "Bruno Teste não está mais na Casa. Os registros continuam nela.",
    );
    expect(pedidos.removidos).toEqual([bruno.usuarioId]);
    expect(screen.queryByText("bruno@exemplo.com")).not.toBeInTheDocument();
    expect(screen.getByText("carla@exemplo.com")).toBeInTheDocument();
  });

  test("deve avisar quando o Membro já tinha saído da Casa", async () => {
    const { membros } = apiDaCasa();
    const { user } = renderRoute(daPraia);
    await linhaDe("Bruno Teste");

    membros.splice(1, 1);
    await escolher(user, "Bruno Teste", "Tornar Administrador");

    expect(await screen.findByRole("alert")).toHaveTextContent(
      "Bruno Teste não está mais na Casa.",
    );
    expect(screen.queryByText("bruno@exemplo.com")).not.toBeInTheDocument();
  });

  test("deve deixar o Administrador passar a Membro só quando a Casa tem outro", async () => {
    apiDaCasa({ membros: [ana, { ...carla, papel: "administrador" }, bruno] });
    const { user } = renderRoute(daPraia);

    await escolher(user, "Ana Teste", "Tornar Membro");

    // Como Membro, a Ana deixa de ver o que só o Administrador faz.
    await waitFor(() =>
      expect(screen.queryByRole("region", { name: "Nome e fuso" })).not.toBeInTheDocument(),
    );
    expect(await linhaDe("Ana Teste")).not.toHaveTextContent(/Administrador/);
    expect(screen.queryByRole("button", { name: /Ações de/ })).not.toBeInTheDocument();
  });

  test("deve esconder as ações do último Administrador sobre si mesmo", async () => {
    apiDaCasa();
    renderRoute(daPraia);

    await linhaDe("Ana Teste");
    expect(screen.queryByRole("button", { name: "Ações de Ana Teste" })).not.toBeInTheDocument();
    expect(screen.getByRole("button", { name: "Ações de Bruno Teste" })).toBeInTheDocument();
  });

  test("deve mostrar a um Membro só a lista e a saída", async () => {
    apiDaCasa({
      casaId: apartamento.id,
      membros: [
        { ...bruno, papel: "administrador" },
        { ...ana, papel: "membro" },
      ],
    });
    renderRoute(doApartamento);

    expect(await linhaDe("Bruno Teste")).toHaveTextContent(/Administrador/);
    expect(screen.getByRole("region", { name: "Sair da Casa" })).toBeInTheDocument();
    expect(screen.queryByRole("button", { name: /Ações de/ })).not.toBeInTheDocument();
    expect(screen.queryByRole("link", { name: "Convidar" })).not.toBeInTheDocument();
    expect(screen.queryByRole("region", { name: "Nome e fuso" })).not.toBeInTheDocument();
    expect(screen.queryByRole("region", { name: "Excluir a Casa" })).not.toBeInTheDocument();
  });
});

describe("nome e fuso, em /casas/:casaId/administracao", () => {
  test("deve renomear a Casa e mudar o fuso", async () => {
    const { casas } = apiDaCasa();
    const { user } = renderRoute(daPraia);
    const dados = await secao("Nome e fuso");

    const nome = dados.getByLabelText("Nome");
    await user.clear(nome);
    await user.type(nome, "Casa do Mato");
    await user.selectOptions(dados.getByLabelText("Fuso horário"), "America/Manaus");
    expect(dados.getByText(/em America\/Manaus/)).toBeInTheDocument();
    await user.click(dados.getByRole("button", { name: "Salvar" }));

    expect(await dados.findByRole("status")).toHaveTextContent("Alterações salvas.");
    expect(casas.editadas).toEqual([{ nome: "Casa do Mato", fuso: "America/Manaus" }]);
    // O nome novo aparece também no seletor da casca.
    expect(await screen.findByRole("button", { name: /Casa do Mato/ })).toBeInTheDocument();
  });

  test("deve pedir um nome antes de chamar a API", async () => {
    const { casas } = apiDaCasa();
    const { user } = renderRoute(daPraia);
    const dados = await secao("Nome e fuso");

    await user.clear(dados.getByLabelText("Nome"));
    await user.click(dados.getByRole("button", { name: "Salvar" }));

    expect(await dados.findByText("Informe o nome da Casa.")).toBeInTheDocument();
    expect(casas.editadas).toEqual([]);
  });
});

describe("sair da Casa, em /casas/:casaId/administracao", () => {
  const comoMembro: Pick<ApiDeMembrosOptions, "casaId" | "membros"> = {
    casaId: apartamento.id,
    membros: [
      { ...bruno, papel: "administrador" },
      { ...ana, papel: "membro" },
    ],
  };

  test("deve sair depois de confirmar e abrir a outra Casa do Usuário", async () => {
    const { casas } = apiDaCasa(comoMembro);
    const { user } = renderRoute(doApartamento);
    const sair = await secao("Sair da Casa");

    await user.click(sair.getByRole("button", { name: "Sair da Casa" }));
    expect(sair.getByText(/precisa de um novo Convite/)).toBeInTheDocument();
    expect(casas.saidas).toEqual([]);
    await user.click(sair.getByRole("button", { name: "Sair de Apartamento Centro" }));

    expect(await screen.findByRole("heading", { name: "Painel" })).toBeInTheDocument();
    expect(casas.saidas).toEqual([apartamento.id]);
    await user.click(screen.getByRole("button", { name: /Casa da Praia/ }));
    expect(await screen.findAllByRole("menuitemradio")).toHaveLength(1);
  });

  test("deve pedir ao último Administrador que promova outro Membro antes", async () => {
    apiDaCasa();
    renderRoute(daPraia);
    const sair = await secao("Sair da Casa");

    expect(sair.getByText(/torne outro Membro Administrador antes/)).toBeInTheDocument();
    expect(sair.queryByRole("button")).not.toBeInTheDocument();
  });

  test("deve dizer a quem está sozinho que a Casa se encerra pela exclusão", async () => {
    apiDaCasa({ membros: [ana] });
    renderRoute(daPraia);
    const sair = await secao("Sair da Casa");

    expect(sair.getByText(/Só você está nesta Casa/)).toBeInTheDocument();
    expect(sair.queryByRole("button")).not.toBeInTheDocument();
  });

  test("deve avisar quem virou o último Administrador com a tela aberta", async () => {
    const { membros } = apiDaCasa({ membros: [ana, { ...bruno, papel: "administrador" }] });
    server.use(
      http.delete(`/api/casas/${casaDaPraia.id}/participacao`, () =>
        HttpResponse.json(
          { code: codigosDosMembros.ultimoAdministrador, message: "Último." },
          { status: 409 },
        ),
      ),
    );
    const { user } = renderRoute(daPraia);
    const sair = await secao("Sair da Casa");
    await user.click(sair.getByRole("button", { name: "Sair da Casa" }));

    // O Bruno deixou de administrar enquanto a tela estava aberta.
    Object.assign(membros[1] ?? {}, { papel: "membro" });
    await user.click(sair.getByRole("button", { name: "Sair de Casa da Praia" }));

    expect(await sair.findByText(/torne outro Membro Administrador antes/)).toBeInTheDocument();
  });
});

describe("excluir a Casa, em /casas/:casaId/administracao", () => {
  test("deve excluir só com o nome da Casa digitado e abrir a outra Casa", async () => {
    const { casas } = apiDaCasa();
    const { user } = renderRoute(daPraia);
    const exclusao = await secao("Excluir a Casa");

    await user.click(exclusao.getByRole("button", { name: "Excluir a Casa" }));
    const excluir = exclusao.getByRole("button", { name: "Excluir a Casa" });
    await user.type(exclusao.getByLabelText(/Digite Casa da Praia para confirmar/), "Casa da");
    expect(excluir).toBeDisabled();
    await user.type(exclusao.getByLabelText(/Digite Casa da Praia para confirmar/), " Praia");
    await user.click(excluir);

    expect(await screen.findByRole("button", { name: /Apartamento Centro/ })).toBeInTheDocument();
    expect(casas.excluidas).toEqual([{ nome: "Casa da Praia" }]);
  });

  test("deve levar a criar uma Casa quem excluiu a única que tinha", async () => {
    apiDaCasa({ casas: { casas: [casaDaPraia] }, membros: [ana] });
    const { user } = renderRoute(daPraia);
    const exclusao = await secao("Excluir a Casa");

    await user.click(exclusao.getByRole("button", { name: "Excluir a Casa" }));
    await user.type(exclusao.getByLabelText(/Digite Casa da Praia/), "Casa da Praia");
    await user.click(exclusao.getByRole("button", { name: "Excluir a Casa" }));

    expect(await screen.findByRole("heading", { name: "Crie a sua Casa" })).toBeInTheDocument();
  });

  test("deve pedir o nome atual quando a Casa mudou de nome com a tela aberta", async () => {
    const { casas } = apiDaCasa();
    const { user } = renderRoute(daPraia);
    const exclusao = await secao("Excluir a Casa");
    await user.click(exclusao.getByRole("button", { name: "Excluir a Casa" }));
    await user.type(exclusao.getByLabelText(/Digite Casa da Praia/), "Casa da Praia");

    Object.assign(casas.estado.casas[0] ?? {}, { nome: "Casa do Mato" });
    await user.click(exclusao.getByRole("button", { name: "Excluir a Casa" }));

    expect(await exclusao.findByRole("alert")).toHaveTextContent(
      "A Casa mudou de nome. Digite o nome atual.",
    );
    expect(await exclusao.findByLabelText(/Digite Casa do Mato/)).toBeInTheDocument();
    expect(exclusao.getByRole("button", { name: "Excluir a Casa" })).toBeDisabled();
  });
});
