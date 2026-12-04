import {
  type Casa,
  type CasaDaLista,
  codigosDasCasas,
  type NovaCasa,
  type RespostaCasas,
  type RespostaSessao,
} from "@gaveta/shared";
import { HttpResponse, http } from "msw";
import { server } from "@/test/server";

export const sessaoDaAna: RespostaSessao = {
  user: { id: "usuario-1", name: "Ana Teste", email: "ana@exemplo.com" },
};

export const casaDaPraia: CasaDaLista = {
  id: "6f1c2b9e-1a4d-4c3e-9b8a-2d5e7f0a1b2c",
  nome: "Casa da Praia",
  papel: "administrador",
};

export const apartamento: CasaDaLista = {
  id: "0b7d4e2a-5c6f-4a1b-8e9d-3f2a1c0b9e8d",
  nome: "Apartamento Centro",
  papel: "membro",
};

export interface ApiDeCasasOptions {
  /** As Casas de que a Ana é Membro. Por padrão, a Casa da Praia e o Apartamento Centro. */
  casas?: CasaDaLista[];
  /** Por padrão, a primeira Casa. */
  ultimaCasaId?: string | null;
  /** O "hoje" de toda Casa. Por padrão, 2026-03-09. */
  hoje?: string;
}

/**
 * A API simulada da Ana entrando no Gaveta: a sessão dela e as rotas das
 * Casas. Devolve o que o web pediu, para o teste conferir.
 */
export function apiDeCasas({
  casas = [casaDaPraia, apartamento],
  ultimaCasaId = casas[0]?.id ?? null,
  hoje = "2026-03-09",
}: ApiDeCasasOptions = {}) {
  const estado: RespostaCasas = { casas: [...casas], ultimaCasaId };
  const pedidos = { usos: [] as string[], criadas: [] as NovaCasa[] };
  const verCasa = (casa: CasaDaLista): Casa => ({ ...casa, fuso: "America/Sao_Paulo", hoje });

  server.use(
    http.get("/api/auth/get-session", () => HttpResponse.json(sessaoDaAna)),
    http.get("/api/casas", () => HttpResponse.json(estado)),
    http.get("/api/casas/:casaId", ({ params }) => {
      const casa = estado.casas.find((c) => c.id === params.casaId);
      if (!casa) {
        return HttpResponse.json(
          { code: codigosDasCasas.casaNaoEncontrada, message: "Casa não encontrada." },
          { status: 404 },
        );
      }
      return HttpResponse.json(verCasa(casa));
    }),
    http.put("/api/casas/:casaId/uso", ({ params }) => {
      const casaId = String(params.casaId);
      pedidos.usos.push(casaId);
      estado.ultimaCasaId = casaId;
      return new HttpResponse(null, { status: 204 });
    }),
    http.post("/api/casas", async ({ request }) => {
      const nova = (await request.json()) as NovaCasa;
      pedidos.criadas.push(nova);
      const casa: CasaDaLista = {
        id: crypto.randomUUID(),
        nome: nova.nome,
        papel: "administrador",
      };
      estado.casas.push(casa);
      estado.ultimaCasaId = casa.id;
      return HttpResponse.json(verCasa(casa), { status: 201 });
    }),
  );
  return pedidos;
}
