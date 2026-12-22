import { screen, within } from "@testing-library/react";
import { HttpResponse, http } from "msw";
import { describe, expect, test } from "vitest";
import { cozinha, lavanderia, sala } from "@/test/bens";
import { apiDeCasas, casaDaPraia } from "@/test/casas";
import { apiDeCompras } from "@/test/compras";
import { renderRoute } from "@/test/render-route";
import { server } from "@/test/server";
import { noCelular } from "@/test/tela";

const nova = `/casas/${casaDaPraia.id}/compras/nova`;

describe("Nova Compra, em /casas/:casaId/compras/nova", () => {
  test("deve cadastrar a Compra com os Bens que vieram nela, e abrir a Compra", async () => {
    apiDeCasas();
    const { pedidos } = apiDeCompras();
    const { user } = renderRoute(nova);

    const formulario = await screen.findByRole("form", { name: "Nova Compra" });
    const campo = within(formulario);
    // A Compra é quase sempre de hoje: a data já vem com o "hoje" da Casa.
    expect(campo.getByLabelText("Data")).toHaveValue("2026-03-09");
    await user.type(campo.getByLabelText("Loja"), " Móveis Modelo ");
    await user.type(campo.getByLabelText("Valor total (R$)"), "3.200,00");
    await user.click(campo.getByRole("radio", { name: "Carnê ou boleto" }));
    await user.clear(campo.getByLabelText("Parcelas"));
    await user.type(campo.getByLabelText("Parcelas"), "8");
    expect(campo.getByText(/^8× de R\$\s400,00$/)).toBeInTheDocument();

    await user.type(campo.getByLabelText("Nome do Bem 1"), "Secadora");
    await user.type(campo.getByLabelText("Marca do Bem 1"), "Lavamax");
    await user.type(campo.getByLabelText("Valor do Bem 1 (R$)"), "1.899,90");
    await user.selectOptions(campo.getByLabelText("Cômodo do Bem 1"), "Lavanderia");
    await user.click(campo.getByRole("button", { name: "Outro Bem" }));
    await user.type(campo.getByLabelText("Nome do Bem 2"), "Cafeteira");
    await user.selectOptions(campo.getByLabelText("Cômodo do Bem 2"), "Cozinha");
    await user.click(campo.getByRole("button", { name: "Salvar Compra" }));

    expect(
      await screen.findByRole("heading", { level: 1, name: "Móveis Modelo" }),
    ).toBeInTheDocument();
    expect(screen.getByRole("status")).toHaveTextContent("Compra cadastrada.");
    expect(pedidos.comprasCadastradas).toEqual([
      {
        loja: "Móveis Modelo",
        data: "2026-03-09",
        valorTotal: 320_000,
        formaDePagamento: "carne-ou-boleto",
        parcelas: 8,
        bens: [
          {
            nome: "Secadora",
            marca: "Lavamax",
            modelo: null,
            numeroDeSerie: null,
            comodoId: lavanderia.id,
            valor: 189_990,
          },
          {
            nome: "Cafeteira",
            marca: null,
            modelo: null,
            numeroDeSerie: null,
            comodoId: cozinha.id,
            valor: null,
          },
        ],
      },
    ]);
  });

  test("deve pedir a loja, o valor total e o nome do Bem antes de cadastrar", async () => {
    apiDeCasas();
    const { pedidos } = apiDeCompras();
    const { user } = renderRoute(nova);

    const campo = within(await screen.findByRole("form", { name: "Nova Compra" }));
    await user.clear(campo.getByLabelText("Data"));
    await user.type(campo.getByLabelText("Valor do Bem 1 (R$)"), "mil reais");
    await user.click(campo.getByRole("button", { name: "Salvar Compra" }));

    expect(await campo.findByText("Informe a loja.")).toBeInTheDocument();
    expect(campo.getByText("Informe a data.")).toBeInTheDocument();
    expect(campo.getByText("Informe o valor total.")).toBeInTheDocument();
    expect(campo.getByText("Informe o nome do Bem.")).toBeInTheDocument();
    expect(campo.getByText("Informe o valor em reais, como 1.299,90.")).toBeInTheDocument();
    expect(pedidos.comprasCadastradas).toEqual([]);
  });

  test("deve pedir as parcelas só quando a Compra não é à vista", async () => {
    apiDeCasas();
    const { pedidos } = apiDeCompras();
    const { user } = renderRoute(nova);

    const campo = within(await screen.findByRole("form", { name: "Nova Compra" }));
    expect(campo.getByRole("radio", { name: "À vista" })).toBeChecked();
    expect(campo.queryByLabelText("Parcelas")).not.toBeInTheDocument();
    await user.click(campo.getByRole("radio", { name: "Cartão" }));
    await user.clear(campo.getByLabelText("Parcelas"));
    await user.type(campo.getByLabelText("Loja"), "Loja Teste");
    await user.type(campo.getByLabelText("Valor total (R$)"), "80");
    await user.type(campo.getByLabelText("Nome do Bem 1"), "Ventilador");
    await user.click(campo.getByRole("button", { name: "Salvar Compra" }));
    expect(await campo.findByText("Informe o número de parcelas.")).toBeInTheDocument();
    expect(pedidos.comprasCadastradas).toEqual([]);

    // O campo some com o que tinha de errado, e não segura a Compra à vista.
    await user.click(campo.getByRole("radio", { name: "À vista" }));
    await user.click(campo.getByRole("button", { name: "Salvar Compra" }));

    await screen.findByRole("heading", { level: 1, name: "Loja Teste" });
    expect(pedidos.comprasCadastradas).toEqual([
      expect.objectContaining({ formaDePagamento: "a-vista", parcelas: 1, valorTotal: 8_000 }),
    ]);
  });

  test("deve somar os Bens e dizer quantos estão sem valor, sem exigir que a soma confira", async () => {
    apiDeCasas();
    apiDeCompras();
    const { user } = renderRoute(nova);

    const campo = within(await screen.findByRole("form", { name: "Nova Compra" }));
    await user.type(campo.getByLabelText("Valor total (R$)"), "1000");
    await user.type(campo.getByLabelText("Valor do Bem 1 (R$)"), "650,50");
    await user.click(campo.getByRole("button", { name: "Outro Bem" }));

    const soma = campo.getByRole("row", { name: /^Soma dos Bens/ });
    expect(soma).toHaveTextContent(/^Soma dos Bens, de R\$\s1\.000,00 · 1 sem valorR\$\s650,50$/);
  });

  test("deve tirar um Bem da lista, menos quando é o único", async () => {
    apiDeCasas();
    apiDeCompras();
    const { user } = renderRoute(nova);

    const campo = within(await screen.findByRole("form", { name: "Nova Compra" }));
    expect(campo.getByRole("button", { name: "Tirar o Bem 1" })).toBeDisabled();
    await user.type(campo.getByLabelText("Nome do Bem 1"), "Secadora");
    await user.click(campo.getByRole("button", { name: "Outro Bem" }));
    await user.type(campo.getByLabelText("Nome do Bem 2"), "Cafeteira");
    await user.click(campo.getByRole("button", { name: "Tirar o Bem 1" }));

    expect(campo.getByLabelText("Nome do Bem 1")).toHaveValue("Cafeteira");
    expect(campo.queryByLabelText("Nome do Bem 2")).not.toBeInTheDocument();
  });

  test("deve ir para o próximo Bem com Enter, e acrescentar um depois do último, sem salvar", async () => {
    apiDeCasas();
    const { pedidos } = apiDeCompras();
    const { user } = renderRoute(nova);

    const campo = within(await screen.findByRole("form", { name: "Nova Compra" }));
    // O Bem ainda sem nome não abre outro em branco.
    await user.type(campo.getByLabelText("Nome do Bem 1"), "{Enter}");
    expect(campo.queryByLabelText("Nome do Bem 2")).not.toBeInTheDocument();
    await user.type(campo.getByLabelText("Nome do Bem 1"), "Secadora{Enter}");
    expect(campo.getByLabelText("Nome do Bem 2")).toHaveFocus();
    await user.type(campo.getByLabelText("Valor do Bem 1 (R$)"), "{Enter}");
    expect(campo.getByLabelText("Nome do Bem 2")).toHaveFocus();
    expect(campo.queryByLabelText("Nome do Bem 3")).not.toBeInTheDocument();
    expect(pedidos.comprasCadastradas).toEqual([]);
  });

  test("deve começar cada Bem no Cômodo em que a pessoa estava", async () => {
    apiDeCasas();
    apiDeCompras();
    const { user } = renderRoute(`${nova}?comodo=${cozinha.id}`);

    const campo = within(await screen.findByRole("form", { name: "Nova Compra" }));
    await user.click(campo.getByRole("button", { name: "Outro Bem" }));

    expect(campo.getByLabelText("Cômodo do Bem 1")).toHaveValue(cozinha.id);
    expect(campo.getByLabelText("Cômodo do Bem 2")).toHaveValue(cozinha.id);
  });

  test("deve avisar em qual Bem o Cômodo escolhido foi removido por outro Membro", async () => {
    apiDeCasas();
    const { pedidos, estado } = apiDeCompras();
    const { user } = renderRoute(nova);

    const campo = within(await screen.findByRole("form", { name: "Nova Compra" }));
    await user.type(campo.getByLabelText("Loja"), "Loja Teste");
    await user.type(campo.getByLabelText("Valor total (R$)"), "500");
    await user.type(campo.getByLabelText("Nome do Bem 1"), "Tapete");
    await user.selectOptions(campo.getByLabelText("Cômodo do Bem 1"), "Cozinha");
    await user.click(campo.getByRole("button", { name: "Outro Bem" }));
    await user.type(campo.getByLabelText("Nome do Bem 2"), "Poltrona");
    await user.selectOptions(campo.getByLabelText("Cômodo do Bem 2"), "Sala");
    estado.comodos = estado.comodos.filter((comodo) => comodo.id !== sala.id);
    await user.click(campo.getByRole("button", { name: "Salvar Compra" }));

    const comodo = campo.getByLabelText("Cômodo do Bem 2");
    const celula = comodo.closest("td") as HTMLElement;
    expect(
      await within(celula).findByText(
        "O Cômodo escolhido não existe mais nesta Casa. Escolha outro.",
      ),
    ).toBeInTheDocument();
    expect(comodo).toHaveValue("");
    expect(campo.getByLabelText("Cômodo do Bem 1")).toHaveValue(cozinha.id);
    expect(pedidos.comprasCadastradas).toHaveLength(1);
  });

  test("deve dizer que não salvou quando não dá para saber qual Cômodo foi removido", async () => {
    apiDeCasas();
    const { estado } = apiDeCompras();
    const { user } = renderRoute(`${nova}?comodo=${sala.id}`);

    const campo = within(await screen.findByRole("form", { name: "Nova Compra" }));
    await user.type(campo.getByLabelText("Loja"), "Loja Teste");
    await user.type(campo.getByLabelText("Valor total (R$)"), "500");
    await user.type(campo.getByLabelText("Nome do Bem 1"), "Tapete");
    estado.comodos = estado.comodos.filter((comodo) => comodo.id !== sala.id);
    server.use(http.get("*/comodos", () => HttpResponse.error()));
    await user.click(campo.getByRole("button", { name: "Salvar Compra" }));

    expect(await campo.findByRole("alert")).toHaveTextContent(
      "Não foi possível salvar a Compra. Tente de novo.",
    );
    expect(campo.getByLabelText("Nome do Bem 1")).toHaveValue("Tapete");
  });

  test("deve manter o que foi digitado quando a API não responde", async () => {
    apiDeCasas();
    apiDeCompras();
    server.use(http.post("*/compras", () => HttpResponse.error()));
    const { user } = renderRoute(nova);

    const campo = within(await screen.findByRole("form", { name: "Nova Compra" }));
    await user.type(campo.getByLabelText("Loja"), "Loja Teste");
    await user.type(campo.getByLabelText("Valor total (R$)"), "500");
    await user.type(campo.getByLabelText("Nome do Bem 1"), "Tapete");
    await user.click(campo.getByRole("button", { name: "Salvar Compra" }));

    expect(await campo.findByRole("alert")).toHaveTextContent(
      "Não foi possível falar com o Gaveta. Confira a conexão e tente de novo.",
    );
    expect(campo.getByLabelText("Loja")).toHaveValue("Loja Teste");
  });
});

describe("Nova Compra no celular", () => {
  test("deve cadastrar com o nome e o valor de cada Bem, deixando o resto recolhido", async () => {
    noCelular();
    apiDeCasas();
    const { pedidos } = apiDeCompras();
    const { user } = renderRoute(nova);

    const campo = within(await screen.findByRole("form", { name: "Nova Compra" }));
    await user.type(campo.getByLabelText("Loja"), "Eletro Exemplo");
    await user.type(campo.getByLabelText("Nome do Bem 1"), "Secadora");
    expect(campo.queryByLabelText("Marca do Bem 1")).not.toBeInTheDocument();
    await user.type(campo.getByLabelText("Valor do Bem 1 (R$)"), "1899,9{Enter}");
    await user.type(campo.getByLabelText("Nome do Bem 2"), "Cafeteira");
    const [, mais] = campo.getAllByRole("button", { name: /^Cômodo, marca, modelo e série/ });
    await user.click(mais as HTMLElement);
    await user.type(campo.getByLabelText("Marca do Bem 2"), "Cafemax");
    await user.selectOptions(campo.getByLabelText("Cômodo do Bem 2"), "Cozinha");
    await user.click(mais as HTMLElement);
    // Recolhido, o Bem mostra o que foi preenchido.
    expect(mais).toHaveTextContent("Cozinha · Cafemax");
    await user.type(campo.getByLabelText("Valor total (R$)"), "2.100,00");
    expect(campo.getByText(/^Soma dos Bens: R\$\s1\.899,90 · 1 sem valor$/)).toBeInTheDocument();
    await user.click(campo.getByRole("button", { name: "Salvar Compra" }));

    await screen.findByRole("heading", { level: 1, name: "Eletro Exemplo" });
    expect(pedidos.comprasCadastradas).toEqual([
      expect.objectContaining({
        valorTotal: 210_000,
        bens: [
          expect.objectContaining({ nome: "Secadora", valor: 189_990, comodoId: null }),
          expect.objectContaining({ nome: "Cafeteira", marca: "Cafemax", comodoId: cozinha.id }),
        ],
      }),
    ]);
  });

  test("deve abrir o Bem que tem algo a corrigir no que estava recolhido", async () => {
    noCelular();
    apiDeCasas();
    const { estado } = apiDeCompras();
    const { user } = renderRoute(`${nova}?comodo=${sala.id}`);

    const campo = within(await screen.findByRole("form", { name: "Nova Compra" }));
    await user.type(campo.getByLabelText("Loja"), "Loja Teste");
    await user.type(campo.getByLabelText("Nome do Bem 1"), "Tapete");
    await user.type(campo.getByLabelText("Valor total (R$)"), "500");
    estado.comodos = estado.comodos.filter((comodo) => comodo.id !== sala.id);
    await user.click(campo.getByRole("button", { name: "Salvar Compra" }));

    expect(await campo.findByLabelText("Cômodo do Bem 1")).toHaveAccessibleDescription(
      "O Cômodo escolhido não existe mais nesta Casa. Escolha outro.",
    );
  });
});
