import {
  type Bem,
  type Comodo,
  type ComodoDoBem,
  codigosDosBens,
  codigosDosComodos,
  dadosDoBemSchema,
  nomeDoComodoSchema,
} from "@gaveta/shared";
import { HttpResponse, http } from "msw";
import { casaDaPraia } from "@/test/casas";
import { server } from "@/test/server";

// Os testes rodam no fuso de São Paulo (vitest.config.ts): 12:40 UTC é 09:40 ali.
const cadastroDaAna = {
  criadoPor: { nome: "Ana Teste" },
  criadoEm: "2026-03-02T12:40:00.000Z",
  alteradoPor: { nome: "Ana Teste" },
  alteradoEm: "2026-03-02T12:40:00.000Z",
};

export const cozinha: Comodo = {
  id: "1c7e2a4b-8d3f-4e6a-9b1c-2d3e4f5a6b7c",
  nome: "Cozinha",
  autoria: {
    ...cadastroDaAna,
    alteradoPor: { nome: "Bruno Teste" },
    alteradoEm: "2026-03-05T22:15:00.000Z",
  },
};
export const lavanderia: Comodo = {
  id: "2d8f3b5c-9e4a-4f7b-8c2d-3e4f5a6b7c8d",
  nome: "Lavanderia",
  autoria: cadastroDaAna,
};
export const sala: Comodo = {
  id: "3e9a4c6d-0f5b-4a8c-9d3e-4f5a6b7c8d9e",
  nome: "Sala",
  autoria: cadastroDaAna,
};

/** O Cômodo como o Bem o mostra: só o lugar. */
const noBem = ({ id, nome }: Comodo): ComodoDoBem => ({ id, nome });

export const geladeira: Bem = {
  id: "4fa05d7e-1a6c-4b9d-8e4f-5a6b7c8d9e0f",
  nome: "Geladeira duplex",
  marca: "Frigel",
  modelo: "FX-480",
  numeroDeSerie: "FX480-22B-0193",
  comodo: noBem(cozinha),
  valor: 349_900,
  compra: null,
  autoria: {
    ...cadastroDaAna,
    alteradoPor: { nome: "Bruno Teste" },
    alteradoEm: "2026-03-11T21:05:00.000Z",
  },
};

export const fogao: Bem = {
  id: "5ab16e8f-2b7d-4cae-9f5a-6b7c8d9e0f1a",
  nome: "Fogão 5 bocas",
  marca: "Fornax",
  modelo: "Chef 5Q",
  numeroDeSerie: null,
  comodo: noBem(cozinha),
  valor: 128_990,
  compra: null,
  autoria: cadastroDaAna,
};

export const maquinaDeLavar: Bem = {
  id: "6bc27f9a-3c8e-4dbf-8a6b-7c8d9e0f1a2b",
  nome: "Máquina de lavar",
  marca: "Lavamax",
  modelo: "LV-12",
  numeroDeSerie: "LV12-0045-7781",
  comodo: noBem(lavanderia),
  valor: 215_000,
  compra: null,
  autoria: cadastroDaAna,
};

export const furadeira: Bem = {
  id: "7cd38a0b-4d9f-4ec0-9b7c-8d9e0f1a2b3c",
  nome: "Furadeira",
  marca: "Pratik",
  modelo: null,
  numeroDeSerie: null,
  comodo: null,
  valor: null,
  compra: null,
  autoria: cadastroDaAna,
};

/** O instante dos cadastros e das alterações na API simulada: 12/03/2026, 12:00 em São Paulo. */
export const agoraNaApi = "2026-03-12T15:00:00.000Z";

const porNome = new Intl.Collator("pt-BR", { sensitivity: "base" });
/** Pelo nome, em ordem alfabética, como a API devolve. */
export const emOrdem = <T extends { nome: string }>(itens: T[]) =>
  itens.toSorted((a, b) => porNome.compare(a.nome, b.nome));

export const recusa = (status: number, code: string, message: string) =>
  HttpResponse.json({ code, message }, { status });

export interface ApiDeBensOptions {
  /** Os Bens da Casa da Praia. Por padrão, a geladeira, o fogão, a máquina de lavar e a furadeira. */
  bens?: Bem[];
  /** Os Cômodos da Casa da Praia. Por padrão, a Cozinha, a Lavanderia e a Sala. */
  comodos?: Comodo[];
}

/**
 * Os Bens e os Cômodos da Casa da Praia na API simulada, com as mesmas recusas
 * da API: o Cômodo que não existe, o nome repetido, o Bem que já foi excluído.
 * Devolve o que o web pediu e as listas vivas, para o teste mexer nelas.
 */
export function apiDeBens({
  bens = [geladeira, fogao, maquinaDeLavar, furadeira],
  comodos = [cozinha, lavanderia, sala],
}: ApiDeBensOptions = {}) {
  const estado = { bens: [...bens], comodos: [...comodos] };
  const pedidos = {
    cadastrados: [] as unknown[],
    editados: [] as { id: string; corpo: unknown }[],
    excluidos: [] as string[],
    criados: [] as string[],
    renomeados: [] as { id: string; nome: string }[],
    removidos: [] as string[],
  };
  const base = `/api/casas/${casaDaPraia.id}`;
  const comodoDe = (id: string | null) =>
    id === null ? null : (estado.comodos.find((c) => c.id === id) ?? "ausente");
  const repetido = (nome: string, outroQue?: string) =>
    estado.comodos.some(
      (c) =>
        c.id !== outroQue && c.nome.toLocaleLowerCase("pt-BR") === nome.toLocaleLowerCase("pt-BR"),
    );
  const comodoAusente = () =>
    recusa(
      422,
      codigosDosComodos.comodoNaoEncontrado,
      "O Cômodo escolhido não existe mais nesta Casa.",
    );
  const bemAusente = () => recusa(404, codigosDosBens.bemNaoEncontrado, "Bem não encontrado.");
  const comodoNaoEncontrado = () =>
    recusa(404, codigosDosComodos.comodoNaoEncontrado, "Cômodo não encontrado.");
  const nomeRepetido = () =>
    recusa(409, codigosDosComodos.comodoRepetido, "A Casa já tem um Cômodo com este nome.");

  server.use(
    http.get(`${base}/bens`, () => HttpResponse.json({ bens: emOrdem(estado.bens) })),
    http.post(`${base}/bens`, async ({ request }) => {
      const corpo = await request.json();
      pedidos.cadastrados.push(corpo);
      const dados = dadosDoBemSchema.parse(corpo);
      const comodo = comodoDe(dados.comodoId);
      if (comodo === "ausente") return comodoAusente();
      const assinatura = { nome: "Ana Teste" };
      const { comodoId: _, ...resto } = dados;
      const bem: Bem = {
        id: crypto.randomUUID(),
        ...resto,
        comodo: comodo && noBem(comodo),
        compra: null,
        autoria: {
          criadoPor: assinatura,
          criadoEm: agoraNaApi,
          alteradoPor: assinatura,
          alteradoEm: agoraNaApi,
        },
      };
      estado.bens.push(bem);
      return HttpResponse.json(bem, { status: 201 });
    }),
    http.put(`${base}/bens/:bemId`, async ({ params, request }) => {
      const corpo = await request.json();
      const id = String(params.bemId);
      pedidos.editados.push({ id, corpo });
      const indice = estado.bens.findIndex((b) => b.id === id);
      if (indice < 0) return bemAusente();
      const dados = dadosDoBemSchema.parse(corpo);
      const comodo = comodoDe(dados.comodoId);
      if (comodo === "ausente") return comodoAusente();
      const { comodoId: _, ...resto } = dados;
      const anterior = estado.bens[indice] as Bem;
      const bem: Bem = {
        ...anterior,
        ...resto,
        comodo: comodo && noBem(comodo),
        autoria: {
          ...anterior.autoria,
          alteradoPor: { nome: "Ana Teste" },
          alteradoEm: agoraNaApi,
        },
      };
      estado.bens[indice] = bem;
      return HttpResponse.json(bem);
    }),
    http.delete(`${base}/bens/:bemId`, ({ params }) => {
      const id = String(params.bemId);
      pedidos.excluidos.push(id);
      const bem = estado.bens.find((b) => b.id === id);
      if (!bem) return bemAusente();
      const outros = estado.bens.filter((b) => b.id !== id);
      if (bem.compra && !outros.some((b) => b.compra?.id === bem.compra?.id)) {
        return recusa(409, codigosDosBens.ultimoBemDaCompra, "Este é o único Bem da Compra.");
      }
      estado.bens = outros;
      return new HttpResponse(null, { status: 204 });
    }),
    http.get(`${base}/comodos`, () => HttpResponse.json({ comodos: emOrdem(estado.comodos) })),
    http.post(`${base}/comodos`, async ({ request }) => {
      const { nome } = nomeDoComodoSchema.parse(await request.json());
      pedidos.criados.push(nome);
      if (repetido(nome)) return nomeRepetido();
      const assinatura = { nome: "Ana Teste" };
      const comodo: Comodo = {
        id: crypto.randomUUID(),
        nome,
        autoria: {
          criadoPor: assinatura,
          criadoEm: agoraNaApi,
          alteradoPor: assinatura,
          alteradoEm: agoraNaApi,
        },
      };
      estado.comodos.push(comodo);
      return HttpResponse.json(comodo, { status: 201 });
    }),
    http.put(`${base}/comodos/:comodoId`, async ({ params, request }) => {
      const id = String(params.comodoId);
      const { nome } = nomeDoComodoSchema.parse(await request.json());
      pedidos.renomeados.push({ id, nome });
      const indice = estado.comodos.findIndex((c) => c.id === id);
      if (indice < 0) return comodoNaoEncontrado();
      if (repetido(nome, id)) return nomeRepetido();
      const anterior = estado.comodos[indice] as Comodo;
      const comodo: Comodo = {
        id,
        nome,
        autoria: {
          ...anterior.autoria,
          alteradoPor: { nome: "Ana Teste" },
          alteradoEm: agoraNaApi,
        },
      };
      estado.comodos[indice] = comodo;
      estado.bens = estado.bens.map((b) =>
        b.comodo?.id === id ? { ...b, comodo: noBem(comodo) } : b,
      );
      return HttpResponse.json(comodo);
    }),
    http.delete(`${base}/comodos/:comodoId`, ({ params }) => {
      const id = String(params.comodoId);
      pedidos.removidos.push(id);
      const indice = estado.comodos.findIndex((c) => c.id === id);
      if (indice < 0) return comodoNaoEncontrado();
      estado.comodos.splice(indice, 1);
      estado.bens = estado.bens.map((b) => (b.comodo?.id === id ? { ...b, comodo: null } : b));
      return new HttpResponse(null, { status: 204 });
    }),
  );
  return { pedidos, estado };
}
