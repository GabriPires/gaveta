import { screen, waitFor, within } from "@testing-library/react";
import { describe, expect, test } from "vitest";
import { apartamento, apiDeCasas, casaDaPraia } from "@/test/casas";
import { apiDeConvites, conviteDaCarla, conviteDoBruno } from "@/test/convites";
import { renderRoute } from "@/test/render-route";

const convites = `/casas/${casaDaPraia.id}/convites`;

describe("Convites, em /casas/:casaId/convites", () => {
  test("deve mostrar os Convites abertos, com o prazo de cada um e o carimbo nos expirados", async () => {
    apiDeCasas();
    apiDeConvites({ convites: [conviteDoBruno, conviteDaCarla] });

    renderRoute(convites);

    const bruno = await screen.findByRole("link", { name: /bruno@exemplo\.com/ });
    expect(bruno).toHaveTextContent(/18\s*mar/);
    expect(bruno).not.toHaveTextContent(/expirou/i);
    const carla = screen.getByRole("link", { name: /carla@exemplo\.com/ });
    expect(carla).toHaveTextContent(/08\s*mar/);
    expect(within(carla).getByText(/expirou/i)).toBeInTheDocument();
  });

  test("deve avisar quando nenhum Convite espera resposta", async () => {
    apiDeCasas();
    apiDeConvites({ convites: [] });

    renderRoute(convites);

    expect(await screen.findByText(/Nenhum Convite esperando resposta/)).toBeInTheDocument();
  });

  test("deve convidar por e-mail e mostrar o Convite novo na lista", async () => {
    apiDeCasas();
    const { pedidos } = apiDeConvites();
    const { user } = renderRoute(convites);

    await user.click(await screen.findByRole("link", { name: "Convidar" }));
    await user.type(await screen.findByLabelText("E-mail"), "elisa@exemplo.com");
    await user.click(screen.getByRole("button", { name: "Enviar Convite" }));

    expect(await screen.findByRole("status")).toHaveTextContent(
      "Convite enviado para elisa@exemplo.com.",
    );
    expect(pedidos.convidados).toEqual(["elisa@exemplo.com"]);
    expect(screen.getByRole("link", { name: /elisa@exemplo\.com/ })).toHaveTextContent(/19\s*mar/);
  });

  test("deve pedir um e-mail válido antes de convidar", async () => {
    apiDeCasas();
    const { pedidos } = apiDeConvites();
    const { user } = renderRoute(`${convites}?convidar=true`);

    await user.type(await screen.findByLabelText("E-mail"), "elisa");
    await user.click(screen.getByRole("button", { name: "Enviar Convite" }));

    expect(await screen.findByText("Informe um e-mail válido.")).toBeInTheDocument();
    expect(pedidos.convidados).toEqual([]);
  });

  test("deve avisar que o e-mail já tem um Convite aberto, em vez de criar outro", async () => {
    apiDeCasas();
    apiDeConvites({ convites: [conviteDoBruno] });
    const { user } = renderRoute(`${convites}?convidar=true`);

    await user.type(await screen.findByLabelText("E-mail"), "bruno@exemplo.com");
    await user.click(screen.getByRole("button", { name: "Enviar Convite" }));

    expect(
      await screen.findByText(
        "Este e-mail já tem um Convite aberto nesta Casa. Reenvie o que está na lista.",
      ),
    ).toBeInTheDocument();
  });

  test("deve avisar que a pessoa convidada já é Membro da Casa", async () => {
    apiDeCasas();
    apiDeConvites({ membros: ["ana@exemplo.com"] });
    const { user } = renderRoute(`${convites}?convidar=true`);

    await user.type(await screen.findByLabelText("E-mail"), "ana@exemplo.com");
    await user.click(screen.getByRole("button", { name: "Enviar Convite" }));

    expect(await screen.findByText("Esta pessoa já é Membro da Casa.")).toBeInTheDocument();
  });

  test("deve reenviar o Convite escolhido, com um link e um prazo novos", async () => {
    apiDeCasas();
    const { pedidos } = apiDeConvites({ convites: [conviteDoBruno, conviteDaCarla] });
    const { user } = renderRoute(convites);

    await user.click(await screen.findByRole("link", { name: /carla@exemplo\.com/ }));
    await user.click(await screen.findByRole("button", { name: "Reenviar o link" }));

    expect(await screen.findByRole("status")).toHaveTextContent(
      "Link novo enviado para carla@exemplo.com. O anterior deixou de valer.",
    );
    expect(pedidos.reenviados).toEqual([conviteDaCarla.id]);
    const carla = screen.getByRole("link", { name: /carla@exemplo\.com/ });
    await waitFor(() => expect(carla).toHaveTextContent(/19\s*mar/));
    expect(carla).not.toHaveTextContent(/expirou/i);
  });

  test("deve cancelar o Convite escolhido e tirá-lo da lista", async () => {
    apiDeCasas();
    const { pedidos } = apiDeConvites({ convites: [conviteDoBruno, conviteDaCarla] });
    const { user } = renderRoute(convites);

    await user.click(await screen.findByRole("link", { name: /bruno@exemplo\.com/ }));
    await user.click(await screen.findByRole("button", { name: "Cancelar o Convite" }));

    expect(await screen.findByRole("status")).toHaveTextContent(
      "Convite de bruno@exemplo.com cancelado.",
    );
    expect(pedidos.cancelados).toEqual([conviteDoBruno.id]);
    expect(screen.queryByRole("link", { name: /bruno@exemplo\.com/ })).not.toBeInTheDocument();
    expect(screen.getByRole("link", { name: /carla@exemplo\.com/ })).toBeInTheDocument();
  });

  test("deve avisar quando o Convite escolhido deixou de estar aberto", async () => {
    apiDeCasas();
    const { abertos } = apiDeConvites({ convites: [conviteDoBruno] });
    const { user } = renderRoute(`${convites}?convite=${conviteDoBruno.id}`);

    const reenviar = await screen.findByRole("button", { name: "Reenviar o link" });
    // O Bruno aceitou o Convite enquanto a tela estava aberta.
    abertos.splice(0);
    await user.click(reenviar);

    expect(await screen.findByRole("alert")).toHaveTextContent(
      "Este Convite não está mais aberto: foi aceito ou cancelado.",
    );
    expect(screen.queryByRole("link", { name: /bruno@exemplo\.com/ })).not.toBeInTheDocument();
  });

  test("deve chegar aos Convites pelo menu do seletor de Casa", async () => {
    apiDeCasas();
    apiDeConvites();
    const { user } = renderRoute(`/casas/${casaDaPraia.id}`);

    await user.click(await screen.findByRole("button", { name: /Casa da Praia/ }));
    await user.click(await screen.findByRole("menuitem", { name: "Convites" }));

    expect(await screen.findByRole("heading", { name: "Convites" })).toBeInTheDocument();
  });

  test("deve deixar os Convites de fora para o Membro, que não convida", async () => {
    apiDeCasas();
    const { user } = renderRoute(`/casas/${apartamento.id}/convites`);

    expect(await screen.findByRole("heading", { name: "Painel" })).toBeInTheDocument();
    expect(screen.queryByRole("link", { name: "Convites" })).not.toBeInTheDocument();
    await user.click(screen.getByRole("button", { name: /Apartamento Centro/ }));
    expect(await screen.findByRole("menuitem", { name: "Nova Casa" })).toBeInTheDocument();
    expect(screen.queryByRole("menuitem", { name: "Convites" })).not.toBeInTheDocument();
  });
});
