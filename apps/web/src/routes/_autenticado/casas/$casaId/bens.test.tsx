import { screen, waitFor, within } from "@testing-library/react";
import { describe, expect, test } from "vitest";
import { apiDeBens, cozinha, fogao, furadeira, geladeira, lavanderia, sala } from "@/test/bens";
import { apiDeCasas, casaDaPraia } from "@/test/casas";
import { apiDeCompras, geladeiraComprada } from "@/test/compras";
import { renderRoute } from "@/test/render-route";

const bens = `/casas/${casaDaPraia.id}/bens`;

/** Os nomes dos Bens na lista do Cômodo aberto, na ordem da tela. */
function nomesNaLista() {
  const lista = screen.getByRole("list", { name: "Bens" });
  return within(lista)
    .getAllByRole("link")
    .map((link) => link.querySelector("[data-slot=nome-do-bem]")?.textContent);
}

/** O que o painel do Bem mostra para um termo da identificação. */
function definicao(painel: HTMLElement, termo: string) {
  return within(painel).getByText(termo, { selector: "dt" }).nextElementSibling;
}

describe("Bens, em /casas/:casaId/bens", () => {
  test("deve mostrar os Cômodos, com quantos Bens cada um guarda, e todos os Bens da Casa", async () => {
    apiDeCasas();
    apiDeBens();

    renderRoute(bens);

    const comodos = await screen.findByRole("navigation", { name: "Cômodos" });
    const gavetas = within(comodos).getAllByRole("link");
    expect(gavetas.map((g) => g.querySelector("[data-slot=gaveta]")?.textContent)).toEqual([
      "Todos os Bens",
      "Cozinha",
      "Lavanderia",
      "Sala",
      "Sem Cômodo",
    ]);
    expect(gavetas.map((g) => g.querySelector("[data-slot=quantos]")?.textContent)).toEqual([
      "4",
      "2",
      "1",
      "0",
      "1",
    ]);
    expect(nomesNaLista()).toEqual([
      "Fogão 5 bocas",
      "Furadeira",
      "Geladeira duplex",
      "Máquina de lavar",
    ]);
  });

  test("deve filtrar os Bens pelo Cômodo escolhido", async () => {
    apiDeCasas();
    apiDeBens();
    const { user } = renderRoute(bens);

    const comodos = await screen.findByRole("navigation", { name: "Cômodos" });
    await user.click(within(comodos).getByRole("link", { name: /^Cozinha/ }));

    expect(await screen.findByRole("heading", { level: 1, name: "Cozinha" })).toBeInTheDocument();
    expect(within(comodos).getByRole("link", { name: /^Cozinha/ })).toHaveAttribute(
      "aria-current",
      "page",
    );
    expect(nomesNaLista()).toEqual(["Fogão 5 bocas", "Geladeira duplex"]);
  });

  test("deve guardar em Sem Cômodo os Bens que não têm Cômodo", async () => {
    apiDeCasas();
    apiDeBens();

    renderRoute(`${bens}?comodo=nenhum`);

    expect(
      await screen.findByRole("heading", { level: 1, name: "Sem Cômodo" }),
    ).toBeInTheDocument();
    expect(nomesNaLista()).toEqual(["Furadeira"]);
  });

  test("deve abrir o Bem com a identificação, e quem cadastrou e alterou no fuso de quem vê", async () => {
    apiDeCasas();
    apiDeBens();
    const { user } = renderRoute(bens);

    const lista = await screen.findByRole("list", { name: "Bens" });
    await user.click(within(lista).getByRole("link", { name: /Geladeira duplex/ }));

    const painel = await screen.findByRole("region", { name: "Geladeira duplex" });
    expect(definicao(painel, "Cômodo")).toHaveTextContent("Cozinha");
    expect(definicao(painel, "Marca")).toHaveTextContent("Frigel");
    expect(definicao(painel, "Modelo")).toHaveTextContent("FX-480");
    expect(definicao(painel, "Série")).toHaveTextContent("FX480-22B-0193");
    expect(definicao(painel, "Valor")).toHaveTextContent("R$ 3.499,00");
    expect(
      within(painel).getByText("Cadastrado por Ana Teste em 02 MAR 2026, 09:40."),
    ).toBeInTheDocument();
    expect(
      within(painel).getByText("Alterado por Bruno Teste em 11 MAR 2026, 18:05."),
    ).toBeInTheDocument();
  });

  test("deve mostrar só quem cadastrou quando o Bem nunca foi alterado, e um traço no que falta", async () => {
    apiDeCasas();
    apiDeBens();

    renderRoute(`${bens}?bem=${furadeira.id}`);

    const painel = await screen.findByRole("region", { name: "Furadeira" });
    expect(definicao(painel, "Cômodo")).toHaveTextContent("Sem Cômodo");
    expect(definicao(painel, "Série")).toHaveTextContent("—");
    expect(definicao(painel, "Valor")).toHaveTextContent("—");
    expect(within(painel).getByText(/^Cadastrado por Ana Teste/)).toBeInTheDocument();
    expect(within(painel).queryByText(/^Alterado por/)).not.toBeInTheDocument();
    // Um presente, ou algo que veio com o imóvel: não há Compra para mostrar.
    expect(within(painel).queryByRole("region", { name: "Compra" })).not.toBeInTheDocument();
  });

  test("deve cadastrar um Bem no Cômodo aberto, com o valor em reais, e abrir o Bem novo", async () => {
    apiDeCasas();
    const { pedidos } = apiDeBens();
    const { user } = renderRoute(`${bens}?comodo=${lavanderia.id}`);

    await user.click(await screen.findByRole("link", { name: "Novo Bem em Lavanderia" }));
    const formulario = await screen.findByRole("form", { name: "Novo Bem" });
    expect(within(formulario).getByLabelText("Cômodo")).toHaveValue(lavanderia.id);
    await user.type(within(formulario).getByLabelText("Nome"), "Secadora");
    await user.type(within(formulario).getByLabelText("Marca"), " Lavamax ");
    await user.type(within(formulario).getByLabelText("Valor (R$)"), "1.899,90");
    await user.click(within(formulario).getByRole("button", { name: "Cadastrar Bem" }));

    const painel = await screen.findByRole("region", { name: "Secadora" });
    expect(within(painel).getByRole("status")).toHaveTextContent("Bem cadastrado.");
    expect(
      within(painel).getByText("Cadastrado por Ana Teste em 12 MAR 2026, 12:00."),
    ).toBeInTheDocument();
    expect(pedidos.cadastrados).toEqual([
      {
        nome: "Secadora",
        marca: "Lavamax",
        modelo: null,
        numeroDeSerie: null,
        comodoId: lavanderia.id,
        valor: 189_990,
      },
    ]);
    expect(nomesNaLista()).toEqual(["Máquina de lavar", "Secadora"]);
  });

  test("deve pedir o nome e um valor em reais antes de cadastrar", async () => {
    apiDeCasas();
    const { pedidos } = apiDeBens();
    const { user } = renderRoute(`${bens}?novo=true`);

    const formulario = await screen.findByRole("form", { name: "Novo Bem" });
    await user.type(within(formulario).getByLabelText("Valor (R$)"), "mil reais");
    await user.click(within(formulario).getByRole("button", { name: "Cadastrar Bem" }));

    expect(await within(formulario).findByText("Informe o nome do Bem.")).toBeInTheDocument();
    expect(
      within(formulario).getByText("Informe o valor em reais, como 1.299,90."),
    ).toBeInTheDocument();
    expect(pedidos.cadastrados).toEqual([]);
  });

  test("deve editar o Bem, deixando de existir o que ficou em branco", async () => {
    apiDeCasas();
    const { pedidos } = apiDeBens();
    const { user } = renderRoute(`${bens}?comodo=${cozinha.id}&bem=${geladeira.id}`);

    const painel = await screen.findByRole("region", { name: "Geladeira duplex" });
    await user.click(within(painel).getByRole("link", { name: "Editar" }));
    const formulario = await screen.findByRole("form", { name: "Editar Bem" });
    expect(within(formulario).getByLabelText("Valor (R$)")).toHaveValue("3.499,00");
    await user.clear(within(formulario).getByLabelText("Número de série"));
    await user.selectOptions(within(formulario).getByLabelText("Cômodo"), "Sala");
    await user.click(within(formulario).getByRole("button", { name: "Salvar alterações" }));

    const editado = await screen.findByRole("region", { name: "Geladeira duplex" });
    expect(within(editado).getByRole("status")).toHaveTextContent("Alterações salvas.");
    expect(definicao(editado, "Cômodo")).toHaveTextContent("Sala");
    expect(definicao(editado, "Série")).toHaveTextContent("—");
    expect(
      within(editado).getByText("Alterado por Ana Teste em 12 MAR 2026, 12:00."),
    ).toBeInTheDocument();
    expect(pedidos.editados).toEqual([
      {
        id: geladeira.id,
        corpo: {
          nome: "Geladeira duplex",
          marca: "Frigel",
          modelo: "FX-480",
          numeroDeSerie: null,
          comodoId: sala.id,
          valor: 349_900,
        },
      },
    ]);
    expect(nomesNaLista()).toEqual(["Fogão 5 bocas"]);
  });

  test("deve excluir o Bem depois de confirmar, e voltar para o Cômodo", async () => {
    apiDeCasas();
    const { pedidos } = apiDeBens();
    const { user } = renderRoute(`${bens}?comodo=${cozinha.id}&bem=${fogao.id}`);

    const painel = await screen.findByRole("region", { name: "Fogão 5 bocas" });
    await user.click(within(painel).getByRole("button", { name: "Excluir" }));
    expect(pedidos.excluidos).toEqual([]);
    await user.click(within(painel).getByRole("button", { name: "Excluir de vez" }));

    expect(await screen.findByRole("status")).toHaveTextContent("Bem excluído: Fogão 5 bocas.");
    expect(pedidos.excluidos).toEqual([fogao.id]);
    expect(nomesNaLista()).toEqual(["Geladeira duplex"]);
    expect(screen.queryByRole("region", { name: "Fogão 5 bocas" })).not.toBeInTheDocument();
  });

  test("deve mostrar quem criou o Cômodo e quem o alterou por último, no fuso de quem vê", async () => {
    apiDeCasas();
    apiDeBens();

    renderRoute(`${bens}?comodo=${cozinha.id}`);

    expect(
      await screen.findByText("Criado por Ana Teste em 02 MAR 2026, 09:40."),
    ).toBeInTheDocument();
    expect(screen.getByText("Alterado por Bruno Teste em 05 MAR 2026, 19:15.")).toBeInTheDocument();
  });

  test("deve criar um Cômodo e abrir a gaveta dele", async () => {
    apiDeCasas();
    const { pedidos } = apiDeBens();
    const { user } = renderRoute(bens);

    await user.click(await screen.findByRole("button", { name: "Novo Cômodo" }));
    await user.type(screen.getByLabelText("Nome do Cômodo"), "Varanda");
    await user.click(screen.getByRole("button", { name: "Criar" }));

    expect(await screen.findByRole("heading", { level: 1, name: "Varanda" })).toBeInTheDocument();
    expect(pedidos.criados).toEqual(["Varanda"]);
    const comodos = screen.getByRole("navigation", { name: "Cômodos" });
    expect(within(comodos).getByRole("link", { name: /^Varanda/ })).toHaveAttribute(
      "aria-current",
      "page",
    );
    expect(screen.getByText("Nenhum Bem em Varanda.")).toBeInTheDocument();
  });

  test("deve recusar um Cômodo com o nome de outro da Casa", async () => {
    apiDeCasas();
    apiDeBens();
    const { user } = renderRoute(bens);

    await user.click(await screen.findByRole("button", { name: "Novo Cômodo" }));
    await user.type(screen.getByLabelText("Nome do Cômodo"), "cozinha");
    await user.click(screen.getByRole("button", { name: "Criar" }));

    expect(await screen.findByText("A Casa já tem um Cômodo com este nome.")).toBeInTheDocument();
  });

  test("deve renomear o Cômodo pelo menu dele", async () => {
    apiDeCasas();
    const { pedidos } = apiDeBens();
    const { user } = renderRoute(`${bens}?comodo=${cozinha.id}`);

    await user.click(await screen.findByRole("button", { name: "Ações de Cozinha" }));
    await user.click(await screen.findByRole("menuitem", { name: "Renomear" }));
    const nome = screen.getByLabelText("Novo nome do Cômodo");
    await user.clear(nome);
    await user.type(nome, "Cozinha gourmet");
    await user.click(screen.getByRole("button", { name: "Salvar" }));

    expect(
      await screen.findByRole("heading", { level: 1, name: "Cozinha gourmet" }),
    ).toBeInTheDocument();
    expect(pedidos.renomeados).toEqual([{ id: cozinha.id, nome: "Cozinha gourmet" }]);
    expect(nomesNaLista()).toEqual(["Fogão 5 bocas", "Geladeira duplex"]);
  });

  test("deve remover o Cômodo depois de confirmar, e mostrar os Bens dele em Sem Cômodo", async () => {
    apiDeCasas();
    const { pedidos } = apiDeBens();
    const { user } = renderRoute(`${bens}?comodo=${cozinha.id}`);

    await user.click(await screen.findByRole("button", { name: "Ações de Cozinha" }));
    await user.click(await screen.findByRole("menuitem", { name: "Remover" }));
    expect(screen.getByText(/Os 2 Bens dele vão para Sem Cômodo/)).toBeInTheDocument();
    expect(pedidos.removidos).toEqual([]);
    await user.click(screen.getByRole("button", { name: "Remover de vez" }));

    expect(await screen.findByRole("status")).toHaveTextContent(
      "Cômodo removido: Cozinha. Os Bens dele estão em Sem Cômodo.",
    );
    expect(pedidos.removidos).toEqual([cozinha.id]);
    expect(screen.getByRole("heading", { level: 1, name: "Sem Cômodo" })).toBeInTheDocument();
    expect(nomesNaLista()).toEqual(["Fogão 5 bocas", "Furadeira", "Geladeira duplex"]);
    const comodos = screen.getByRole("navigation", { name: "Cômodos" });
    expect(within(comodos).queryByRole("link", { name: /^Cozinha/ })).not.toBeInTheDocument();
  });

  test("deve avisar que o Cômodo escolhido foi removido por outro Membro, e tirá-lo da escolha", async () => {
    apiDeCasas();
    const { pedidos, estado } = apiDeBens();
    const { user } = renderRoute(`${bens}?comodo=${sala.id}&novo=true`);

    const formulario = await screen.findByRole("form", { name: "Novo Bem" });
    estado.comodos = estado.comodos.filter((comodo) => comodo.id !== sala.id);
    await user.type(within(formulario).getByLabelText("Nome"), "Poltrona");
    await user.click(within(formulario).getByRole("button", { name: "Cadastrar Bem" }));

    expect(
      await within(formulario).findByText(
        "O Cômodo escolhido não existe mais nesta Casa. Escolha outro.",
      ),
    ).toBeInTheDocument();
    const comodo = within(formulario).getByLabelText("Cômodo");
    expect(comodo).toHaveValue("");
    await waitFor(() =>
      expect(within(comodo).queryByRole("option", { name: "Sala" })).not.toBeInTheDocument(),
    );
    expect(pedidos.cadastrados).toHaveLength(1);
  });

  test("deve avisar quando o Bem já tinha sido excluído por outro Membro", async () => {
    apiDeCasas();
    const { estado } = apiDeBens();
    const { user } = renderRoute(`${bens}?comodo=${cozinha.id}&bem=${fogao.id}`);

    const painel = await screen.findByRole("region", { name: "Fogão 5 bocas" });
    estado.bens = estado.bens.filter((bem) => bem.id !== fogao.id);
    await user.click(within(painel).getByRole("button", { name: "Excluir" }));
    await user.click(within(painel).getByRole("button", { name: "Excluir de vez" }));

    expect(await screen.findByRole("alert")).toHaveTextContent(
      "Este Bem não está mais na Casa: foi excluído.",
    );
    expect(nomesNaLista()).toEqual(["Geladeira duplex"]);
  });

  test("deve dizer que o único Bem de uma Compra só sai com ela", async () => {
    apiDeCasas();
    apiDeCompras({ bens: [geladeiraComprada] });
    const { user } = renderRoute(`${bens}?bem=${geladeira.id}`);

    const painel = await screen.findByRole("region", { name: "Geladeira duplex" });
    await user.click(within(painel).getByRole("button", { name: "Excluir" }));
    await user.click(within(painel).getByRole("button", { name: "Excluir de vez" }));

    expect(await within(painel).findByRole("alert")).toHaveTextContent(
      "Geladeira duplex é o único Bem desta Compra. Para tirá-lo, exclua a Compra.",
    );
    expect(nomesNaLista()).toEqual(["Geladeira duplex"]);
  });

  test("deve sugerir por onde começar quando a Casa não tem Bens nem Cômodos", async () => {
    apiDeCasas();
    apiDeBens({ bens: [], comodos: [] });

    renderRoute(bens);

    expect(await screen.findByText(/Nenhum Bem cadastrado/)).toBeInTheDocument();
    expect(screen.getByText(/Crie os lugares da Casa/)).toBeInTheDocument();
    const comodos = screen.getByRole("navigation", { name: "Cômodos" });
    expect(
      within(comodos)
        .getAllByRole("link")
        .map((link) => link.textContent),
    ).toEqual([expect.stringMatching(/^Todos os Bens/)]);
  });
});
