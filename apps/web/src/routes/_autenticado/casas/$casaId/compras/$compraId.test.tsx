import { screen, waitFor, within } from "@testing-library/react";
import { http } from "msw";
import { describe, expect, onTestFinished, test, vi } from "vitest";
import { cozinha, fogao, geladeira, maquinaDeLavar } from "@/test/bens";
import { apiDeCasas, casaDaPraia } from "@/test/casas";
import { apiDeCompras, compraDaCozinha, fogaoComprado, geladeiraComprada } from "@/test/compras";
import { renderRoute } from "@/test/render-route";
import { server } from "@/test/server";

const compras = `/casas/${casaDaPraia.id}/compras`;
const daCozinha = `${compras}/${compraDaCozinha.id}`;

/** O que a tela mostra para um termo do pagamento. */
const definicao = (termo: string) => screen.getByText(termo, { selector: "dt" }).nextElementSibling;

/** Os Bens listados na Compra, na ordem da tela. */
const bensNaCompra = () =>
  within(screen.getByRole("list", { name: "Bens desta Compra" }))
    .getAllByRole("link")
    .map((link) => link.textContent);

describe("Compra, em /casas/:casaId/compras/:compraId", () => {
  test("deve mostrar a Compra com os Bens que vieram nela, o pagamento e quem cadastrou e alterou", async () => {
    apiDeCasas();
    apiDeCompras();

    renderRoute(daCozinha);

    expect(
      await screen.findByRole("heading", { level: 1, name: "Eletro Exemplo" }),
    ).toBeInTheDocument();
    expect(screen.getByText("Compra de 27 FEV 2026")).toBeInTheDocument();
    expect(screen.getByText("Cadastrada por Ana Teste em 02 MAR 2026, 09:40.")).toBeInTheDocument();
    expect(screen.getByText("Alterada por Bruno Teste em 05 MAR 2026, 19:15.")).toBeInTheDocument();
    expect(bensNaCompra()).toEqual([
      expect.stringMatching(/^Fogão 5 bocasCozinha · Fornax Chef 5QR\$\s1\.289,90$/),
      expect.stringMatching(/^Geladeira duplexCozinha · Frigel FX-480R\$\s3\.499,00$/),
    ]);
    expect(screen.getByText("Valor total").nextElementSibling).toHaveTextContent("R$ 5.248,90");
    expect(definicao("Forma")).toHaveTextContent("Cartão");
    expect(definicao("Parcelas")).toHaveTextContent("10× de R$ 524,89");
  });

  test("deve mostrar só a forma de pagamento quando a Compra não foi parcelada", async () => {
    apiDeCasas();
    apiDeCompras({
      compras: [{ ...compraDaCozinha, formaDePagamento: "a-vista", parcelas: 1 }],
    });

    renderRoute(daCozinha);

    await screen.findByRole("heading", { level: 1, name: "Eletro Exemplo" });
    expect(definicao("Forma")).toHaveTextContent("À vista");
    expect(screen.queryByText("Parcelas")).not.toBeInTheDocument();
  });

  test("deve ir da Compra ao Bem, e do Bem à Compra", async () => {
    apiDeCasas();
    apiDeCompras();
    const { user } = renderRoute(daCozinha);

    await screen.findByRole("heading", { level: 1, name: "Eletro Exemplo" });
    await user.click(screen.getByRole("link", { name: /^Fogão 5 bocas/ }));

    const painel = await screen.findByRole("region", { name: "Fogão 5 bocas" });
    expect(screen.getByRole("heading", { level: 1, name: "Cozinha" })).toBeInTheDocument();
    const daCompra = within(within(painel).getByRole("region", { name: "Compra" }));
    expect(daCompra.getByText("Loja").nextElementSibling).toHaveTextContent("Eletro Exemplo");
    expect(daCompra.getByText("Data").nextElementSibling).toHaveTextContent("27 FEV 2026");
    await user.click(daCompra.getByRole("link", { name: "Abrir Compra" }));

    expect(
      await screen.findByRole("heading", { level: 1, name: "Eletro Exemplo" }),
    ).toBeInTheDocument();
  });

  test("deve levar aos Bens, com um aviso, quando a Compra não existe mais", async () => {
    apiDeCasas();
    apiDeCompras({ compras: [], bens: [] });

    renderRoute(daCozinha);

    expect(await screen.findByRole("alert")).toHaveTextContent(
      "Esta Compra não está mais na Casa: foi excluída.",
    );
    expect(screen.getByRole("navigation", { name: "Cômodos" })).toBeInTheDocument();
  });
});

describe("Editar a Compra, em /casas/:casaId/compras/:compraId?editar=true", () => {
  test("deve trocar os dados da Compra e dos Bens, acrescentar o que faltou e tirar o que sobrou", async () => {
    apiDeCasas();
    const { pedidos } = apiDeCompras();
    const { user } = renderRoute(daCozinha);

    await user.click(await screen.findByRole("link", { name: "Editar" }));
    const campo = within(await screen.findByRole("form", { name: "Editar Compra" }));
    expect(campo.getByLabelText("Loja")).toHaveValue("Eletro Exemplo");
    expect(campo.getByLabelText("Data")).toHaveValue("2026-02-27");
    expect(campo.getByLabelText("Valor total (R$)")).toHaveValue("5.248,90");
    expect(campo.getByRole("radio", { name: "Cartão" })).toBeChecked();
    expect(campo.getByLabelText("Parcelas")).toHaveValue("10");
    expect(campo.getByLabelText("Nome do Bem 1")).toHaveValue("Fogão 5 bocas");
    expect(campo.getByLabelText("Nome do Bem 2")).toHaveValue("Geladeira duplex");

    await user.clear(campo.getByLabelText("Parcelas"));
    await user.type(campo.getByLabelText("Parcelas"), "12");
    await user.click(campo.getByRole("button", { name: "Tirar o Bem 1" }));
    // Tirar um Bem da Compra o exclui da Casa: a tela diz isso antes de salvar.
    expect(campo.getByText("Ao salvar, sai da Casa de vez: Fogão 5 bocas.")).toBeInTheDocument();
    await user.clear(campo.getByLabelText("Modelo do Bem 1"));
    await user.type(campo.getByLabelText("Modelo do Bem 1"), "FX-500");
    await user.click(campo.getByRole("button", { name: "Outro Bem" }));
    await user.type(campo.getByLabelText("Nome do Bem 2"), "Micro-ondas");
    await user.click(campo.getByRole("button", { name: "Salvar alterações" }));

    expect(await screen.findByRole("status")).toHaveTextContent("Alterações salvas.");
    expect(pedidos.comprasEditadas).toEqual([
      {
        id: compraDaCozinha.id,
        corpo: {
          loja: "Eletro Exemplo",
          data: "2026-02-27",
          valorTotal: 524_890,
          formaDePagamento: "cartao",
          parcelas: 12,
          bens: [
            {
              id: geladeira.id,
              nome: "Geladeira duplex",
              marca: "Frigel",
              modelo: "FX-500",
              numeroDeSerie: "FX480-22B-0193",
              comodoId: cozinha.id,
              valor: 349_900,
            },
            {
              nome: "Micro-ondas",
              marca: null,
              modelo: null,
              numeroDeSerie: null,
              comodoId: null,
              valor: null,
            },
          ],
          bensExcluidos: [fogao.id],
        },
      },
    ]);
    expect(bensNaCompra()).toEqual([
      expect.stringMatching(/^Geladeira duplexCozinha · Frigel FX-500/),
      expect.stringMatching(/^Micro-ondasSem Cômodo—$/),
    ]);
    expect(definicao("Parcelas")).toHaveTextContent("12× de R$ 437,41");
    expect(screen.getByText("Alterada por Ana Teste em 12 MAR 2026, 12:00.")).toBeInTheDocument();
  });

  test("deve deixar na Compra o Bem que outro Membro acrescentou enquanto o formulário estava aberto", async () => {
    apiDeCasas();
    const { pedidos, estado } = apiDeCompras();
    const { user } = renderRoute(`${daCozinha}?editar=true`);

    const campo = within(await screen.findByRole("form", { name: "Editar Compra" }));
    estado.bens.push({
      ...maquinaDeLavar,
      id: "9ef5ac2d-6fb1-4ae2-9d9e-0f1a2b3c4d5e",
      compra: fogaoComprado.compra,
    });
    await user.click(campo.getByRole("button", { name: "Salvar alterações" }));

    await screen.findByRole("status");
    expect(bensNaCompra()).toHaveLength(3);
    expect(pedidos.comprasEditadas).toEqual([
      expect.objectContaining({ corpo: expect.objectContaining({ bensExcluidos: [] }) }),
    ]);
  });

  test("deve salvar só o que a pessoa mudou, sem desfazer o que outro Membro mudou num Bem", async () => {
    apiDeCasas();
    const { pedidos, estado } = apiDeCompras();
    let vistas = 0;
    server.use(
      http.get(`*/compras/${compraDaCozinha.id}`, () => {
        vistas += 1;
      }),
    );
    const { user } = renderRoute(`${daCozinha}?editar=true`);

    const campo = within(await screen.findByRole("form", { name: "Editar Compra" }));
    estado.bens = estado.bens.map((bem) =>
      bem.id === geladeira.id ? { ...bem, numeroDeSerie: "SERIE-DO-BRUNO" } : bem,
    );
    // Voltar para a aba, um minuto depois, busca a Compra de novo com o formulário aberto.
    onTestFinished(() => {
      vi.useRealTimers();
    });
    vi.setSystemTime(Date.now() + 60_000);
    window.dispatchEvent(new Event("visibilitychange"));
    await waitFor(() => expect(vistas).toBe(2));
    await user.clear(campo.getByLabelText("Loja"));
    await user.type(campo.getByLabelText("Loja"), "Loja Teste");
    await user.type(campo.getByLabelText("Modelo do Bem 1"), " Plus");
    await user.click(campo.getByRole("button", { name: "Salvar alterações" }));

    expect(
      await screen.findByRole("heading", { level: 1, name: "Loja Teste" }),
    ).toBeInTheDocument();
    expect(pedidos.comprasEditadas).toEqual([
      expect.objectContaining({
        corpo: expect.objectContaining({
          loja: "Loja Teste",
          bens: [expect.objectContaining({ id: fogao.id, modelo: "Chef 5Q Plus" })],
          bensExcluidos: [],
        }),
      }),
    ]);
    expect(estado.bens.find(({ id }) => id === geladeira.id)?.numeroDeSerie).toBe("SERIE-DO-BRUNO");
  });

  test("deve tirar da lista o Bem que outro Membro excluiu, e dizer qual, sem salvar", async () => {
    apiDeCasas();
    const { estado } = apiDeCompras();
    const { user } = renderRoute(`${daCozinha}?editar=true`);

    const campo = within(await screen.findByRole("form", { name: "Editar Compra" }));
    await user.clear(campo.getByLabelText("Loja"));
    await user.type(campo.getByLabelText("Loja"), "Loja Teste");
    await user.type(campo.getByLabelText("Modelo do Bem 1"), " Plus");
    estado.bens = estado.bens.filter((bem) => bem.id !== fogao.id);
    await user.click(campo.getByRole("button", { name: "Salvar alterações" }));

    expect(await campo.findByRole("alert")).toHaveTextContent(
      "Outro Membro excluiu Fogão 5 bocas desta Compra. Confira os Bens e salve de novo.",
    );
    expect(campo.getByLabelText("Nome do Bem 1")).toHaveValue("Geladeira duplex");
    expect(campo.queryByLabelText("Nome do Bem 2")).not.toBeInTheDocument();
    expect(campo.getByLabelText("Loja")).toHaveValue("Loja Teste");

    await user.click(campo.getByRole("button", { name: "Salvar alterações" }));
    expect(
      await screen.findByRole("heading", { level: 1, name: "Loja Teste" }),
    ).toBeInTheDocument();
  });

  test("deve devolver à lista o Bem tirado quando outro Membro excluiu o que ficaria", async () => {
    apiDeCasas();
    const { pedidos, estado } = apiDeCompras();
    const { user } = renderRoute(`${daCozinha}?editar=true`);

    const campo = within(await screen.findByRole("form", { name: "Editar Compra" }));
    await user.click(campo.getByRole("button", { name: "Tirar o Bem 1" }));
    estado.bens = estado.bens.filter((bem) => bem.id !== geladeira.id);
    await user.click(campo.getByRole("button", { name: "Salvar alterações" }));

    expect(await campo.findByRole("alert")).toHaveTextContent(
      "Outro Membro excluiu Geladeira duplex desta Compra. Como toda Compra tem pelo menos um Bem, a lista traz de volta Fogão 5 bocas. Confira os Bens e salve de novo.",
    );
    expect(campo.getByLabelText("Nome do Bem 1")).toHaveValue("Fogão 5 bocas");
    expect(campo.queryByLabelText("Nome do Bem 2")).not.toBeInTheDocument();
    expect(campo.queryByText(/^Ao salvar, sai da Casa de vez/)).not.toBeInTheDocument();

    await user.click(campo.getByRole("button", { name: "Salvar alterações" }));
    await screen.findByRole("heading", { level: 1, name: "Eletro Exemplo" });
    expect(pedidos.comprasEditadas.at(-1)?.corpo).toMatchObject({ bens: [], bensExcluidos: [] });
    expect(bensNaCompra()).toEqual([expect.stringMatching(/^Fogão 5 bocas/)]);
  });

  test("deve mostrar o Bem que outro Membro pôs no lugar do que excluiu", async () => {
    apiDeCasas();
    const { estado } = apiDeCompras({ bens: [fogaoComprado] });
    const { user } = renderRoute(`${daCozinha}?editar=true`);

    const campo = within(await screen.findByRole("form", { name: "Editar Compra" }));
    await user.type(campo.getByLabelText("Modelo do Bem 1"), " Plus");
    estado.bens = [{ ...maquinaDeLavar, compra: fogaoComprado.compra }];
    await user.click(campo.getByRole("button", { name: "Salvar alterações" }));

    expect(await campo.findByRole("alert")).toHaveTextContent(
      "Outro Membro excluiu Fogão 5 bocas desta Compra. Confira os Bens e salve de novo.",
    );
    expect(campo.getByLabelText("Nome do Bem 1")).toHaveValue("Máquina de lavar");
    expect(campo.queryByLabelText("Nome do Bem 2")).not.toBeInTheDocument();
  });

  test("deve levar aos Bens quando outro Membro excluiu a Compra", async () => {
    apiDeCasas();
    const { estado } = apiDeCompras();
    const { user } = renderRoute(`${daCozinha}?editar=true`);

    const campo = within(await screen.findByRole("form", { name: "Editar Compra" }));
    estado.compras = [];
    estado.bens = [];
    await user.click(campo.getByRole("button", { name: "Salvar alterações" }));

    expect(await screen.findByRole("alert")).toHaveTextContent(
      "Esta Compra não está mais na Casa: foi excluída.",
    );
    expect(screen.queryByRole("form")).not.toBeInTheDocument();
  });

  test("deve voltar para a Compra, sem mudar nada, quando a pessoa cancela", async () => {
    apiDeCasas();
    const { pedidos } = apiDeCompras();
    const { user } = renderRoute(`${daCozinha}?editar=true`);

    const campo = within(await screen.findByRole("form", { name: "Editar Compra" }));
    await user.click(campo.getByRole("button", { name: "Tirar o Bem 1" }));
    await user.click(campo.getByRole("link", { name: "Cancelar" }));

    expect(
      await screen.findByRole("heading", { level: 1, name: "Eletro Exemplo" }),
    ).toBeInTheDocument();
    expect(bensNaCompra()).toHaveLength(2);
    expect(pedidos.comprasEditadas).toEqual([]);
  });
});

/** O que a confirmação de excluir lista, na ordem da tela. */
const bensNaConfirmacao = () =>
  within(screen.getByRole("list", { name: "Bens excluídos com a Compra" }))
    .getAllByRole("listitem")
    .map((item) => item.textContent);

describe("Excluir a Compra", () => {
  test("deve listar os Bens antes, e excluir a Compra com eles depois de confirmar", async () => {
    apiDeCasas();
    const { pedidos } = apiDeCompras();
    const { user } = renderRoute(daCozinha);

    await user.click(await screen.findByRole("button", { name: "Excluir" }));
    expect(screen.getByRole("region", { name: "Excluir a Compra" })).toHaveFocus();
    expect(bensNaConfirmacao()).toEqual(["Fogão 5 bocas", "Geladeira duplex"]);
    expect(pedidos.comprasExcluidas).toEqual([]);
    await user.click(screen.getByRole("button", { name: "Excluir a Compra e os 2 Bens" }));

    expect(await screen.findByRole("status")).toHaveTextContent(
      "Compra excluída: Eletro Exemplo, com 2 Bens.",
    );
    expect(pedidos.comprasExcluidas).toEqual([
      { id: compraDaCozinha.id, corpo: { bensConfirmados: [fogao.id, geladeira.id] } },
    ]);
    const naCasa = within(screen.getByRole("list", { name: "Bens" }));
    expect(naCasa.getAllByRole("link").map((link) => link.textContent)).toEqual([
      expect.stringMatching(/^Furadeira/),
      expect.stringMatching(/^Máquina de lavar/),
    ]);
  });

  test("deve desistir de excluir com Cancelar", async () => {
    apiDeCasas();
    const { pedidos } = apiDeCompras({ bens: [geladeiraComprada] });
    const { user } = renderRoute(daCozinha);

    await user.click(await screen.findByRole("button", { name: "Excluir" }));
    expect(screen.getByRole("button", { name: "Excluir a Compra e o Bem" })).toBeInTheDocument();
    await user.click(screen.getByRole("button", { name: "Cancelar" }));

    expect(
      screen.queryByRole("list", { name: "Bens excluídos com a Compra" }),
    ).not.toBeInTheDocument();
    expect(pedidos.comprasExcluidas).toEqual([]);
  });

  test("deve pedir a confirmação de novo quando outro Membro acrescentou um Bem", async () => {
    apiDeCasas();
    const { pedidos, estado } = apiDeCompras();
    const { user } = renderRoute(daCozinha);

    await user.click(await screen.findByRole("button", { name: "Excluir" }));
    estado.bens.push({
      ...maquinaDeLavar,
      id: "9ef5ac2d-6fb1-4ae2-9d9e-0f1a2b3c4d5e",
      nome: "Micro-ondas",
      compra: fogaoComprado.compra,
    });
    await user.click(screen.getByRole("button", { name: "Excluir a Compra e os 2 Bens" }));

    expect(await screen.findByRole("alert")).toHaveTextContent(
      "Os Bens desta Compra mudaram. Confira a lista e confirme de novo.",
    );
    expect(bensNaConfirmacao()).toEqual(["Fogão 5 bocas", "Geladeira duplex", "Micro-ondas"]);
    await user.click(screen.getByRole("button", { name: "Excluir a Compra e os 3 Bens" }));

    expect(await screen.findByRole("status")).toHaveTextContent(
      "Compra excluída: Eletro Exemplo, com 3 Bens.",
    );
    expect(pedidos.comprasExcluidas).toHaveLength(2);
  });

  test("deve avisar quando a Compra já tinha sido excluída por outro Membro", async () => {
    apiDeCasas();
    const { estado } = apiDeCompras();
    const { user } = renderRoute(daCozinha);

    await user.click(await screen.findByRole("button", { name: "Excluir" }));
    estado.compras = [];
    estado.bens = [];
    await user.click(screen.getByRole("button", { name: "Excluir a Compra e os 2 Bens" }));

    expect(await screen.findByRole("alert")).toHaveTextContent(
      "Esta Compra não está mais na Casa: foi excluída.",
    );
    expect(screen.getByText(/^Nenhum Bem cadastrado/)).toBeInTheDocument();
  });
});
