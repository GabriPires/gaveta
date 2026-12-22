import type { EnvioDeEmail } from "#/email/envio-de-email.ts";
import { normalizarEmail } from "#/modules/acesso/normalizar-email.ts";
import { emailDoConvite, linkDoConvite } from "#/modules/casas/email-do-convite.ts";
import type {
  Convite,
  ConvitesRepository,
  EnvioDoConvite,
  RecusaAoConvidar,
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

/**
 * Um envio do link, ao convidar ou ao reenviar: um token novo, que vale 7 dias
 * a partir de agora. `gravar` guarda o envio (só o hash do token) e devolve o
 * Convite, ou o motivo de não ter gravado; o link só vai por e-mail quando grava.
 */
export async function enviarConvite<Recusa extends string | null>(
  { envioDeEmail, relogio, baseUrl }: Omit<ConvidarDeps, "convites">,
  { casa, administrador }: QuemConvida,
  gravar: (envio: EnvioDoConvite) => Promise<Convite | Recusa>,
): Promise<Convite | Recusa> {
  const { token, tokenHash } = gerarTokenDoConvite();
  const enviadoEm = relogio.agora();
  const convite = await gravar({
    tokenHash,
    convidadoPor: { id: administrador.id, nome: administrador.nome },
    enviadoEm,
    expiraEm: prazoDoConvite(enviadoEm),
  });
  if (typeof convite === "string" || convite === null) return convite;

  await envioDeEmail.enviar(
    emailDoConvite({
      para: convite.email,
      nomeDaCasa: casa.nome,
      nomeDeQuemConvidou: administrador.nome,
      link: linkDoConvite(baseUrl, token),
    }),
  );
  return convite;
}

export function makeConvidar(deps: ConvidarDeps) {
  /**
   * Cria o Convite e manda o link ao e-mail convidado. Recusa o e-mail que já
   * tem um Convite aberto na Casa, e o de quem já é Membro dela.
   */
  return ({
    email,
    ...quem
  }: QuemConvida & { email: string }): Promise<Convite | RecusaAoConvidar> =>
    enviarConvite(deps, quem, (envio) =>
      deps.convites.forCasa(quem.casa.id).criar(normalizarEmail(email), envio),
    );
}
