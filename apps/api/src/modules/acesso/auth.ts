import { codigosDoAcesso, tamanhoDaSenha } from "@gaveta/shared";
import { betterAuth } from "better-auth";
import { drizzleAdapter } from "better-auth/adapters/drizzle";
import { APIError } from "better-auth/api";
import type { Logger } from "pino";
import type { Db } from "#/db/db.ts";
import type { EnvioDeEmail } from "#/email/envio-de-email.ts";
import { emailDeConfirmacao } from "#/modules/acesso/email-de-confirmacao.ts";
import {
  account,
  rateLimit,
  session,
  user,
  verification,
} from "#/modules/acesso/repository/schema.ts";
import type {
  Autorizacao,
  PedidoDeCadastro,
} from "#/modules/acesso/use-cases/autorizar-cadastro.ts";

const segundosPorDia = 24 * 60 * 60;

/**
 * O token do Convite que o cadastro pelo link manda junto, no corpo do
 * sign-up. O Better Auth ignora o campo ao criar o Usuário, e o gancho de
 * entrada o lê.
 */
function tokenDoConviteNoCadastro(corpo: unknown): string | undefined {
  if (typeof corpo !== "object" || corpo === null || !("tokenDoConvite" in corpo)) {
    return undefined;
  }
  return typeof corpo.tokenDoConvite === "string" ? corpo.tokenDoConvite : undefined;
}

/** Onde o Better Auth responde, dentro do /api (ADR 0006). */
export const authBasePath = "/api/auth";

export interface AuthDeps {
  db: Db;
  /** O endereço que se abre no navegador (BASE_URL). */
  baseUrl: string;
  secret: string;
  envioDeEmail: EnvioDeEmail;
  /** A regra de entrada: se o e-mail pode criar um Usuário, e se ele já sai confirmado. */
  autorizarCadastro: (pedido: PedidoDeCadastro) => Promise<Autorizacao>;
  logger: Logger;
}

/** O Better Auth do Gaveta (ADR 0008): e-mail e senha, confirmação obrigatória e sessões no Postgres. */
export function createAuth({
  db,
  baseUrl,
  secret,
  envioDeEmail,
  autorizarCadastro,
  logger,
}: AuthDeps) {
  return betterAuth({
    appName: "Gaveta",
    baseURL: baseUrl,
    basePath: authBasePath,
    secret,
    database: drizzleAdapter(db, {
      provider: "pg",
      schema: { user, session, account, verification, rateLimit },
    }),
    emailAndPassword: {
      enabled: true,
      requireEmailVerification: true,
      minPasswordLength: tamanhoDaSenha.min,
      maxPasswordLength: tamanhoDaSenha.max,
    },
    emailVerification: {
      sendOnSignUp: true,
      // Quem perdeu o link recebe outro ao tentar entrar com a senha certa.
      sendOnSignIn: true,
      autoSignInAfterVerification: true,
      expiresIn: segundosPorDia,
      // O link abre a tela de confirmação do web, que chama a API com o token.
      sendVerificationEmail: async ({ user: novo, token }) => {
        // Quem se cadastrou pelo link do Convite já confirmou o e-mail.
        if (novo.emailVerified) return;
        const link = `${baseUrl}/confirmar-email?token=${encodeURIComponent(token)}`;
        await envioDeEmail.enviar(emailDeConfirmacao({ para: novo.email, nome: novo.name, link }));
      },
    },
    session: {
      expiresIn: 30 * segundosPorDia,
      // Renova a cada uso: a sessão só vence depois de 30 dias parada.
      updateAge: 0,
    },
    rateLimit: {
      enabled: true,
      // No banco, o limite vale entre reinícios e não vaza de um teste para outro.
      storage: "database",
      customRules: {
        // Cinco tentativas de entrar; a sexta espera 5 minutos desde a última.
        "/sign-in/email": { window: 5 * 60, max: 5 },
      },
    },
    databaseHooks: {
      user: {
        create: {
          before: async (novo, contexto) => {
            const { autorizado, emailConfirmado } = await autorizarCadastro({
              email: novo.email,
              tokenDoConvite: tokenDoConviteNoCadastro(contexto?.body),
            });
            if (!autorizado) {
              // Não é 403: o Better Auth troca um 403 daqui por uma resposta de sucesso genérica.
              throw new APIError("BAD_REQUEST", {
                code: codigosDoAcesso.cadastroSoPorConvite,
                message: "O cadastro no Gaveta é só por convite.",
              });
            }
            if (emailConfirmado) return { data: { ...novo, emailVerified: true } };
          },
        },
      },
    },
    advanced: {
      cookiePrefix: "gaveta",
      // Na rede de casa o acesso é por http, e o cookie não pode exigir https (ADR 0004).
      useSecureCookies: baseUrl.startsWith("https://"),
      // O IP do cliente vem só do cabeçalho que as rotas de auth reescrevem (auth-routes.ts).
      ipAddress: { ipAddressHeaders: ["x-forwarded-for"] },
    },
    logger: {
      log: (level, message, ...args) => {
        logger[level]({ args }, message);
      },
    },
    telemetry: { enabled: false },
  });
}

export type Auth = ReturnType<typeof createAuth>;
