import {
  codigosDosConvites,
  conviteDoLinkSchema,
  paramsDoLinkSchema,
  respostaAceiteSchema,
  respostaDeErroSchema,
} from "@gaveta/shared";
import type { FastifyRequest } from "fastify";
import type { FastifyPluginAsyncZod } from "fastify-type-provider-zod";
import type { ConvitesRepository } from "#/modules/casas/repository/convites-repository.ts";
import {
  makeAceitarConvite,
  type RecusaDoAceite,
} from "#/modules/casas/use-cases/aceitar-convite.ts";
import { makeVerConvite } from "#/modules/casas/use-cases/ver-convite.ts";
import type { Relogio } from "#/tempo/relogio.ts";

interface LinkDoConviteDeps {
  convites: ConvitesRepository;
  relogio: Relogio;
}

/**
 * O token do link vai no caminho e vale a entrada numa Casa: nos logs, sai o
 * padrão da rota (`/api/convites/:token`), e não o endereço pedido.
 */
export const semTokenNosLogs = {
  req: (request: FastifyRequest) => ({
    method: request.method,
    url: request.routeOptions.url,
    host: request.host,
    remoteAddress: request.ip,
  }),
};

const conviteNaoEncontrado = {
  code: codigosDosConvites.conviteNaoEncontrado,
  message: "Convite não encontrado.",
} as const;

const recusasDoAceite = {
  "nao-encontrado": { status: 404, ...conviteNaoEncontrado },
  expirado: {
    status: 410,
    code: codigosDosConvites.conviteExpirado,
    message: "Este Convite expirou. Peça a quem convidou você para reenviá-lo.",
  },
  cancelado: {
    status: 410,
    code: codigosDosConvites.conviteCancelado,
    message: "Este Convite foi cancelado.",
  },
  aceito: {
    status: 410,
    code: codigosDosConvites.conviteAceito,
    message: "Este Convite já foi aceito.",
  },
  "de-outro-email": {
    status: 403,
    code: codigosDosConvites.conviteDeOutroEmail,
    message: "Este Convite é para outro e-mail. Entre com o e-mail que recebeu o Convite.",
  },
} as const satisfies Record<RecusaDoAceite, { status: number; code: string; message: string }>;

/** O link do Convite, aberto sem sessão: quem tem o token é o convidado. */
export function linkDoConviteRoutes({
  convites,
  relogio,
}: LinkDoConviteDeps): FastifyPluginAsyncZod {
  const verConvite = makeVerConvite({ convites, relogio });

  return async (app) => {
    app.get(
      "/convites/:token",
      {
        logSerializers: semTokenNosLogs,
        schema: {
          params: paramsDoLinkSchema,
          response: { 200: conviteDoLinkSchema, 404: respostaDeErroSchema },
        },
      },
      async (request, reply) => {
        const convite = await verConvite(request.params.token);
        if (!convite) return reply.code(404).send(conviteNaoEncontrado);
        return {
          casa: { nome: convite.nomeDaCasa },
          convidadoPor: { nome: convite.nomeDeQuemConvidou },
          email: convite.email,
          situacao: convite.situacao,
          expiraEm: convite.expiraEm.toString(),
          temAcesso: convite.temAcesso,
        };
      },
    );
  };
}

/** O aceite do Convite pelo link. Vai atrás de `requireUsuario`: quem aceita já entrou. */
export function aceiteDoConviteRoutes({
  convites,
  relogio,
}: LinkDoConviteDeps): FastifyPluginAsyncZod {
  const aceitarConvite = makeAceitarConvite({ convites, relogio });

  return async (app) => {
    app.post(
      "/convites/:token/aceite",
      {
        logSerializers: semTokenNosLogs,
        schema: {
          params: paramsDoLinkSchema,
          response: {
            200: respostaAceiteSchema,
            403: respostaDeErroSchema,
            404: respostaDeErroSchema,
            410: respostaDeErroSchema,
          },
        },
      },
      async (request, reply) => {
        const aceite = await aceitarConvite({
          token: request.params.token,
          usuario: request.usuario,
        });
        if (typeof aceite === "string") {
          const { status, code, message } = recusasDoAceite[aceite];
          return reply.code(status).send({ code, message });
        }
        return aceite;
      },
    );
  };
}
