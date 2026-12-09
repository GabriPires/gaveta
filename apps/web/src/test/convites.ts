import {
  type CasaDaLista,
  type Convite,
  type ConviteDoLink,
  codigosDosConvites,
  type NovoConvite,
  type RespostaSessao,
} from "@gaveta/shared";
import { HttpResponse, http } from "msw";
import { casaDaPraia } from "@/test/casas";
import { server } from "@/test/server";

// Os instantes ficam ao meio-dia UTC, para o dia ser o mesmo no fuso de quem roda os testes.

export const conviteDoBruno: Convite = {
  id: "2a8f6c1e-4b3d-4e9a-9c7b-1d2e3f4a5b6c",
  email: "bruno@exemplo.com",
  enviadoEm: "2026-03-11T12:00:00.000Z",
  expiraEm: "2026-03-18T12:00:00.000Z",
  situacao: "pendente",
};

export const conviteDaCarla: Convite = {
  id: "7c1d9e2f-3a4b-4c5d-8e6f-0a1b2c3d4e5f",
  email: "carla@exemplo.com",
  enviadoEm: "2026-03-01T12:00:00.000Z",
  expiraEm: "2026-03-08T12:00:00.000Z",
  situacao: "expirado",
};

/** O prazo de um Convite reenviado na API simulada: 7 dias a partir de 2026-03-12. */
export const reenvio = {
  enviadoEm: "2026-03-12T12:00:00.000Z",
  expiraEm: "2026-03-19T12:00:00.000Z",
} as const;

const naoEncontrado = () =>
  HttpResponse.json(
    { code: codigosDosConvites.conviteNaoEncontrado, message: "Convite não encontrado." },
    { status: 404 },
  );

export interface ApiDeConvitesOptions {
  /** Os Convites abertos da Casa da Praia. Por padrão, o do Bruno e o da Carla (expirado). */
  convites?: Convite[];
  /** Os e-mails dos Membros da Casa. Por padrão, o da Ana. */
  membros?: string[];
}

/**
 * Os Convites da Casa da Praia na API simulada, vistos pela Ana, que a
 * administra. Devolve o que o web pediu e a lista viva, para o teste mexer nela.
 */
export function apiDeConvites({
  convites = [conviteDoBruno, conviteDaCarla],
  membros = ["ana@exemplo.com"],
}: ApiDeConvitesOptions = {}) {
  const abertos = [...convites];
  const pedidos = {
    convidados: [] as string[],
    reenviados: [] as string[],
    cancelados: [] as string[],
  };
  const base = `/api/casas/${casaDaPraia.id}/convites`;

  server.use(
    http.get(base, () => HttpResponse.json({ convites: abertos })),
    http.post(base, async ({ request }) => {
      const { email } = (await request.json()) as NovoConvite;
      pedidos.convidados.push(email);
      if (membros.includes(email)) {
        return HttpResponse.json(
          { code: codigosDosConvites.jaEMembro, message: "Esta pessoa já é Membro da Casa." },
          { status: 409 },
        );
      }
      if (abertos.some((convite) => convite.email === email)) {
        return HttpResponse.json(
          { code: codigosDosConvites.conviteAberto, message: "Este e-mail já tem um Convite." },
          { status: 409 },
        );
      }
      const novo: Convite = { id: crypto.randomUUID(), email, ...reenvio, situacao: "pendente" };
      abertos.unshift(novo);
      return HttpResponse.json(novo, { status: 201 });
    }),
    http.post(`${base}/:conviteId/reenvio`, ({ params }) => {
      pedidos.reenviados.push(String(params.conviteId));
      const indice = abertos.findIndex((convite) => convite.id === params.conviteId);
      if (indice < 0) return naoEncontrado();
      const reenviado: Convite = {
        ...(abertos[indice] as Convite),
        ...reenvio,
        situacao: "pendente",
      };
      abertos.splice(indice, 1);
      abertos.unshift(reenviado);
      return HttpResponse.json(reenviado);
    }),
    http.delete(`${base}/:conviteId`, ({ params }) => {
      pedidos.cancelados.push(String(params.conviteId));
      const indice = abertos.findIndex((convite) => convite.id === params.conviteId);
      if (indice < 0) return naoEncontrado();
      abertos.splice(indice, 1);
      return new HttpResponse(null, { status: 204 });
    }),
  );
  return { pedidos, abertos };
}

export const tokenDoLink = "token-do-link-do-bruno";

export const senhaDoBruno = "senha-do-bruno";

/** O Convite do Bruno para a Casa da Praia, visto por quem tem o link. */
export const conviteDoLink: ConviteDoLink = {
  casa: { nome: casaDaPraia.nome },
  convidadoPor: { nome: "Ana Teste" },
  email: conviteDoBruno.email,
  situacao: "pendente",
  expiraEm: conviteDoBruno.expiraEm,
  temAcesso: false,
};

const sessaoDe = (email: string, nome = "Bruno Teste"): RespostaSessao => ({
  user: { id: `usuario-${email}`, name: nome, email },
});

export interface ApiDoLinkOptions {
  /** O Convite do link; `null` quando nenhum Convite tem o token. */
  convite?: ConviteDoLink | null;
  /** O e-mail com que o navegador já entrou. Por padrão, nenhum. */
  sessao?: string | null;
}

/**
 * A API simulada de quem abre o link do Convite do Bruno: o Convite, a sessão,
 * o cadastro e a entrada do Better Auth, o aceite e, depois dele, as Casas do
 * Bruno. Devolve o que o web pediu.
 */
export function apiDoLink({
  convite = conviteDoLink,
  sessao: emailDaSessao = null,
}: ApiDoLinkOptions = {}) {
  let sessao: RespostaSessao = emailDaSessao ? sessaoDe(emailDaSessao) : null;
  let estado = convite;
  const senhas = new Map<string, string>();
  if (convite?.temAcesso) senhas.set(convite.email, senhaDoBruno);
  const casas: CasaDaLista[] = [];
  const pedidos = {
    cadastros: [] as unknown[],
    entradas: [] as string[],
    aceites: 0,
    saidas: 0,
  };

  server.use(
    http.get("/api/auth/get-session", () => HttpResponse.json(sessao)),
    http.get("/api/convites/:token", ({ params }) =>
      params.token === tokenDoLink && estado ? HttpResponse.json(estado) : naoEncontrado(),
    ),
    http.post("/api/auth/sign-up/email", async ({ request }) => {
      const corpo = (await request.json()) as { email: string; password: string };
      pedidos.cadastros.push(corpo);
      senhas.set(corpo.email, corpo.password);
      if (estado) estado = { ...estado, temAcesso: true };
      return HttpResponse.json({ token: null, user: { email: corpo.email } });
    }),
    http.post("/api/auth/sign-in/email", async ({ request }) => {
      const { email, password } = (await request.json()) as { email: string; password: string };
      pedidos.entradas.push(email);
      if (senhas.get(email) !== password) {
        return HttpResponse.json(
          { code: "INVALID_EMAIL_OR_PASSWORD", message: "Invalid email or password" },
          { status: 401 },
        );
      }
      sessao = sessaoDe(email);
      return HttpResponse.json({ redirect: false });
    }),
    http.post("/api/auth/sign-out", () => {
      pedidos.saidas += 1;
      sessao = null;
      return HttpResponse.json({ success: true });
    }),
    http.post("/api/convites/:token/aceite", ({ params }) => {
      if (params.token !== tokenDoLink || !estado) return naoEncontrado();
      if (sessao?.user.email !== estado.email) {
        return HttpResponse.json(
          { code: codigosDosConvites.conviteDeOutroEmail, message: "Outro e-mail." },
          { status: 403 },
        );
      }
      pedidos.aceites += 1;
      estado = { ...estado, situacao: "aceito" };
      casas.push({ ...casaDaPraia, papel: "membro" });
      return HttpResponse.json({ casaId: casaDaPraia.id });
    }),
    http.get("/api/casas", () => HttpResponse.json({ casas, ultimaCasaId: null })),
    http.get("/api/casas/:casaId", ({ params }) => {
      const casa = casas.find((c) => c.id === params.casaId);
      if (!casa) return HttpResponse.json({ code: "CASA_NAO_ENCONTRADA" }, { status: 404 });
      return HttpResponse.json({ ...casa, fuso: "America/Sao_Paulo", hoje: "2026-03-12" });
    }),
    http.put("/api/casas/:casaId/uso", () => new HttpResponse(null, { status: 204 })),
  );
  return pedidos;
}
