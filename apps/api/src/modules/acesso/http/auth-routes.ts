import type { FastifyPluginAsync, FastifyRequest } from "fastify";
import type { Auth } from "#/modules/acesso/auth.ts";

/** Cabeçalhos que descrevem a requisição original, e não valem para a que vai ao Better Auth. */
const cabecalhosDaConexao = new Set(["host", "connection", "content-length", "transfer-encoding"]);

/** A requisição do Fastify no formato Fetch, que o Better Auth recebe. */
function toFetchRequest(request: FastifyRequest): Request {
  const headers = new Headers();
  for (const [name, value] of Object.entries(request.headers)) {
    if (value === undefined || cabecalhosDaConexao.has(name)) continue;
    headers.set(name, Array.isArray(value) ? value.join(", ") : value);
  }
  // O limite de tentativas conta por IP. Vai o que o Fastify resolveu (com o
  // proxy do Coolify, pelo trustProxy), e nunca o que o cliente escreveu.
  headers.set("x-forwarded-for", request.ip);

  return new Request(new URL(request.url, `${request.protocol}://${request.host}`), {
    method: request.method,
    headers,
    // O Fastify já leu o JSON; o Better Auth lê de novo.
    body: request.body === undefined ? undefined : JSON.stringify(request.body),
  });
}

/** As rotas do Better Auth (ADR 0008): cadastro, confirmação de e-mail, entrada, saída e sessão. */
export function authRoutes({ auth }: { auth: Auth }): FastifyPluginAsync {
  return async (app) => {
    app.route({
      method: ["GET", "POST"],
      url: "/auth/*",
      // A query leva tokens que valem uma entrada (o do link de confirmação): fora dos logs.
      logSerializers: {
        req: (request: FastifyRequest) => ({
          method: request.method,
          url: request.url.split("?")[0],
          host: request.host,
          remoteAddress: request.ip,
        }),
      },
      handler: async (request, reply) => {
        const response = await auth.handler(toFetchRequest(request));

        reply.code(response.status);
        for (const [name, value] of response.headers) {
          if (name !== "set-cookie") reply.header(name, value);
        }
        const cookies = response.headers.getSetCookie();
        if (cookies.length > 0) reply.header("set-cookie", cookies);
        return reply.send(response.body ? await response.text() : undefined);
      },
    });
  };
}
