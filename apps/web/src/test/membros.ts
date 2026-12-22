import { codigosDosMembros, type Membro, type NovoPapel } from "@gaveta/shared";
import { HttpResponse, http } from "msw";
import { type apiDeCasas, casaDaPraia } from "@/test/casas";
import { server } from "@/test/server";

export const ana: Membro = {
  usuarioId: "usuario-1",
  nome: "Ana Teste",
  email: "ana@exemplo.com",
  papel: "administrador",
};

export const bruno: Membro = {
  usuarioId: "usuario-2",
  nome: "Bruno Teste",
  email: "bruno@exemplo.com",
  papel: "membro",
};

export const carla: Membro = {
  usuarioId: "usuario-3",
  nome: "Carla Teste",
  email: "carla@exemplo.com",
  papel: "membro",
};

const recusar = (code: string, status: number) =>
  HttpResponse.json({ code, message: code }, { status });

export interface ApiDeMembrosOptions {
  /** A Casa dos Membros. Por padrão, a Casa da Praia. */
  casaId?: string;
  /** Por padrão, a Ana, que administra, e o Bruno e a Carla, que são Membros. */
  membros?: Membro[];
  /** As Casas da API simulada, para o papel da Ana mudar também nelas. */
  casas?: ReturnType<typeof apiDeCasas>;
}

/**
 * Os Membros de uma Casa na API simulada, com a regra do último Administrador.
 * Devolve o que o web pediu e a lista viva, para o teste mexer nela.
 */
export function apiDeMembros({
  casaId = casaDaPraia.id,
  membros: iniciais = [ana, bruno, carla],
  casas,
}: ApiDeMembrosOptions = {}) {
  const membros = iniciais.map((membro) => ({ ...membro }));
  const pedidos = { papeis: [] as [string, string][], removidos: [] as string[] };
  const base = `/api/casas/${casaId}/membros`;
  const achar = (usuarioId: unknown) => membros.find((m) => m.usuarioId === usuarioId);
  const isUltimo = (membro: Membro) =>
    membro.papel === "administrador" &&
    membros.filter((m) => m.papel === "administrador").length === 1;

  server.use(
    http.get(base, () => HttpResponse.json({ membros })),
    http.put(`${base}/:usuarioId/papel`, async ({ params, request }) => {
      const { papel } = (await request.json()) as NovoPapel;
      pedidos.papeis.push([String(params.usuarioId), papel]);
      const membro = achar(params.usuarioId);
      if (!membro) return recusar(codigosDosMembros.membroNaoEncontrado, 404);
      if (papel === "membro" && isUltimo(membro)) {
        return recusar(codigosDosMembros.ultimoAdministrador, 409);
      }
      membro.papel = papel;
      const casa = casas?.estado.casas.find((c) => c.id === casaId);
      if (casa && membro.usuarioId === ana.usuarioId) casa.papel = papel;
      return HttpResponse.json(membro);
    }),
    http.delete(`${base}/:usuarioId`, ({ params }) => {
      pedidos.removidos.push(String(params.usuarioId));
      const membro = achar(params.usuarioId);
      if (!membro) return recusar(codigosDosMembros.membroNaoEncontrado, 404);
      if (isUltimo(membro)) return recusar(codigosDosMembros.ultimoAdministrador, 409);
      membros.splice(membros.indexOf(membro), 1);
      return new HttpResponse(null, { status: 204 });
    }),
  );
  return { pedidos, membros };
}
