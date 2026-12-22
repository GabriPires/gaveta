import {
  type Bem,
  bemDaCompraSchema,
  type Compra,
  type CompraDoBem,
  codigosDasCompras,
  codigosDosBens,
  codigosDosComodos,
  compraSemBem,
  type DadosDoBem,
  edicaoDaCompraSchema,
  exclusaoDaCompraSchema,
  novaCompraSchema,
} from "@gaveta/shared";
import { HttpResponse, http } from "msw";
import {
  type ApiDeBensOptions,
  agoraNaApi,
  apiDeBens,
  emOrdem,
  fogao,
  furadeira,
  geladeira,
  maquinaDeLavar,
  recusa,
} from "@/test/bens";
import { casaDaPraia } from "@/test/casas";
import { server } from "@/test/server";

/** A Compra guardada pela API simulada: os Bens dela são os que a citam. */
type CompraSemBens = Omit<Compra, "bens">;

/** Uma Compra com a Geladeira e o Fogão, no cartão. */
export const compraDaCozinha: CompraSemBens = {
  id: "8de49b1c-5ea0-4fd1-8c8d-9e0f1a2b3c4d",
  loja: "Eletro Exemplo",
  data: "2026-02-27",
  valorTotal: 524_890,
  formaDePagamento: "cartao",
  parcelas: 10,
  autoria: {
    criadoPor: { nome: "Ana Teste" },
    criadoEm: "2026-03-02T12:40:00.000Z",
    alteradoPor: { nome: "Bruno Teste" },
    alteradoEm: "2026-03-05T22:15:00.000Z",
  },
};

const noBem = ({ id, loja, data }: CompraSemBens): CompraDoBem => ({ id, loja, data });

export const geladeiraComprada: Bem = { ...geladeira, compra: noBem(compraDaCozinha) };
export const fogaoComprado: Bem = { ...fogao, compra: noBem(compraDaCozinha) };

const assinatura = { nome: "Ana Teste" };

/**
 * As Compras da Casa da Praia na API simulada, junto com os Bens e os Cômodos
 * (`apiDeBens`). Por padrão, a `compraDaCozinha`. Devolve o que o web pediu e
 * as listas vivas, para o teste mexer nelas como outro Membro mexeria.
 */
export function apiDeCompras({
  compras = [compraDaCozinha],
  bens = [geladeiraComprada, fogaoComprado, maquinaDeLavar, furadeira],
  ...opcoes
}: ApiDeBensOptions & { compras?: CompraSemBens[] } = {}) {
  const { estado: dosBens, pedidos: pedidosDosBens } = apiDeBens({ bens, ...opcoes });
  const estado = Object.assign(dosBens, { compras: [...compras] });
  const pedidos = {
    ...pedidosDosBens,
    comprasCadastradas: [] as unknown[],
    comprasEditadas: [] as { id: string; corpo: unknown }[],
    comprasExcluidas: [] as { id: string; corpo: unknown }[],
  };
  const base = `/api/casas/${casaDaPraia.id}/compras`;

  const daCompra = (id: string) => estado.bens.filter((bem) => bem.compra?.id === id);
  const ver = (compra: CompraSemBens): Compra => ({
    ...compra,
    bens: emOrdem(daCompra(compra.id)).map((bem) => bemDaCompraSchema.parse(bem)),
  });
  const ausente = () =>
    recusa(404, codigosDasCompras.compraNaoEncontrada, "Compra não encontrada.");
  const comodoAusente = (bens: DadosDoBem[]) =>
    bens.some(({ comodoId }) => comodoId && !estado.comodos.some((c) => c.id === comodoId))
      ? recusa(
          422,
          codigosDosComodos.comodoNaoEncontrado,
          "O Cômodo escolhido não existe mais nesta Casa.",
        )
      : null;
  const guardar = (compra: CompraSemBens, { comodoId, ...dados }: DadosDoBem, anterior?: Bem) => {
    const comodo = estado.comodos.find((c) => c.id === comodoId);
    const alteracao = { alteradoPor: assinatura, alteradoEm: agoraNaApi };
    const bem: Bem = {
      id: anterior?.id ?? crypto.randomUUID(),
      ...dados,
      comodo: comodo ? { id: comodo.id, nome: comodo.nome } : null,
      compra: noBem(compra),
      autoria: {
        ...(anterior?.autoria ?? { criadoPor: assinatura, criadoEm: agoraNaApi }),
        ...alteracao,
      },
    };
    estado.bens = [...estado.bens.filter(({ id }) => id !== bem.id), bem];
  };

  server.use(
    http.post(base, async ({ request }) => {
      const corpo = await request.json();
      pedidos.comprasCadastradas.push(corpo);
      const { bens: novos, ...dados } = novaCompraSchema.parse(corpo);
      const recusada = comodoAusente(novos);
      if (recusada) return recusada;
      const compra: CompraSemBens = {
        id: crypto.randomUUID(),
        ...dados,
        autoria: {
          criadoPor: assinatura,
          criadoEm: agoraNaApi,
          alteradoPor: assinatura,
          alteradoEm: agoraNaApi,
        },
      };
      estado.compras.push(compra);
      for (const bem of novos) guardar(compra, bem);
      return HttpResponse.json(ver(compra), { status: 201 });
    }),
    http.get(`${base}/:compraId`, ({ params }) => {
      const compra = estado.compras.find(({ id }) => id === params.compraId);
      return compra ? HttpResponse.json(ver(compra)) : ausente();
    }),
    http.put(`${base}/:compraId`, async ({ params, request }) => {
      const corpo = await request.json();
      const id = String(params.compraId);
      pedidos.comprasEditadas.push({ id, corpo });
      const anterior = estado.compras.find((compra) => compra.id === id);
      if (!anterior) return ausente();
      const { bens: editados, bensExcluidos, ...dados } = edicaoDaCompraSchema.parse(corpo);
      const atuais = daCompra(id).filter((bem) => !bensExcluidos.includes(bem.id));
      if (editados.some((bem) => bem.id && !atuais.some((atual) => atual.id === bem.id))) {
        return recusa(
          422,
          codigosDosBens.bemNaoEncontrado,
          "Um dos Bens não está mais nesta Compra.",
        );
      }
      if (atuais.length === 0 && editados.length === 0) {
        return recusa(422, codigosDasCompras.compraSemBem, compraSemBem);
      }
      const recusada = comodoAusente(editados);
      if (recusada) return recusada;
      const compra: CompraSemBens = {
        ...anterior,
        ...dados,
        autoria: { ...anterior.autoria, alteradoPor: assinatura, alteradoEm: agoraNaApi },
      };
      estado.compras = estado.compras.map((outra) => (outra.id === id ? compra : outra));
      estado.bens = estado.bens.filter((bem) => !bensExcluidos.includes(bem.id));
      for (const { id: bemId, ...bem } of editados) {
        guardar(
          compra,
          bem,
          atuais.find((atual) => atual.id === bemId),
        );
      }
      return HttpResponse.json(ver(compra));
    }),
    http.delete(`${base}/:compraId`, async ({ params, request }) => {
      const corpo = await request.json();
      const id = String(params.compraId);
      pedidos.comprasExcluidas.push({ id, corpo });
      if (!estado.compras.some((compra) => compra.id === id)) return ausente();
      const { bensConfirmados } = exclusaoDaCompraSchema.parse(corpo);
      if (daCompra(id).some((bem) => !bensConfirmados.includes(bem.id))) {
        return recusa(
          409,
          codigosDasCompras.bensPorConfirmar,
          "A Compra tem Bens que a confirmação não listou.",
        );
      }
      estado.compras = estado.compras.filter((compra) => compra.id !== id);
      estado.bens = estado.bens.filter((bem) => bem.compra?.id !== id);
      return new HttpResponse(null, { status: 204 });
    }),
  );
  return { pedidos, estado };
}
