import type { EnvioDeEmail } from "#/email/envio-de-email.ts";
import { normalizarEmail } from "#/modules/acesso/normalizar-email.ts";
import { emailDoConvite, linkDoConvite } from "#/modules/casas/email-do-convite.ts";
import type {
  Convite,
  ConvitesRepository,
} from "#/modules/casas/repository/convites-repository.ts";
import { prazoDoConvite } from "#/modules/casas/situacao-do-convite.ts";
import { gerarTokenDoConvite } from "#/modules/casas/token-do-convite.ts";
import type { Relogio } from "#/tempo/relogio.ts";

export interface ConvidarDeps {
  convites: ConvitesRepository;
  envioDeEmail: EnvioDeEmail;
  relogio: Relogio;
  baseUrl: string;
}

/** Quem convida, e em que Casa: o Administrador da sessão e a Casa da rota. */
export interface QuemConvida {
  casa: { id: string; nome: string };
  administrador: { id: string; nome: string };
}

export function makeConvidar({ convites, envioDeEmail, relogio, baseUrl }: ConvidarDeps) {
  /**
   * Cria o Convite e manda o link ao e-mail convidado. Recusa o e-mail que já
   * tem um Convite aberto na Casa, e o de quem já é Membro dela.
   */
  return async ({
    casa,
    administrador,
    email,
  }: QuemConvida & { email: string }): Promise<Convite | "convite-aberto" | "ja-e-membro"> => {
    const { token, tokenHash } = gerarTokenDoConvite();
    const enviadoEm = relogio.agora();
    const convite = await convites.forCasa(casa.id).criar(normalizarEmail(email), {
      tokenHash,
      convidadoPorId: administrador.id,
      enviadoEm,
      expiraEm: prazoDoConvite(enviadoEm),
    });
    if (typeof convite === "string") return convite;

    await envioDeEmail.enviar(
      emailDoConvite({
        para: convite.email,
        nomeDaCasa: casa.nome,
        nomeDeQuemConvidou: administrador.nome,
        link: linkDoConvite(baseUrl, token),
      }),
    );
    return convite;
  };
}
