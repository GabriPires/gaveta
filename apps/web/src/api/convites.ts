import {
  type Convite,
  type ConviteDoLink,
  codigosDosConvites,
  conviteDoLinkSchema,
  conviteSchema,
  type NovoConvite,
  type RespostaAceite,
  respostaAceiteSchema,
  respostaConvitesSchema,
} from "@gaveta/shared";
import { api, motivoDaRecusa } from "@/api/client";

const convitesDa = (casaId: string) => `/casas/${encodeURIComponent(casaId)}/convites`;

/** Os Convites abertos da Casa, do envio mais recente ao mais antigo. Só para o Administrador. */
export async function getConvites(casaId: string): Promise<Convite[]> {
  const response = await api.get(convitesDa(casaId));
  return respostaConvitesSchema.parse(response.data).convites;
}

/** Convida o e-mail para a Casa: a API manda o link para ele. */
export async function convidar(casaId: string, novo: NovoConvite): Promise<Convite> {
  const response = await api.post(convitesDa(casaId), novo);
  return conviteSchema.parse(response.data);
}

/** Manda um link novo, com prazo novo. O link anterior deixa de valer. */
export async function reenviarConvite(casaId: string, conviteId: string): Promise<Convite> {
  const response = await api.post(`${convitesDa(casaId)}/${encodeURIComponent(conviteId)}/reenvio`);
  return conviteSchema.parse(response.data);
}

export async function cancelarConvite(casaId: string, conviteId: string): Promise<void> {
  await api.delete(`${convitesDa(casaId)}/${encodeURIComponent(conviteId)}`);
}

/** O Convite visto por quem tem o link, ou `null` quando nenhum Convite tem o token. */
export async function getConviteDoLink(token: string): Promise<ConviteDoLink | null> {
  try {
    const response = await api.get(`/convites/${encodeURIComponent(token)}`);
    return conviteDoLinkSchema.parse(response.data);
  } catch (error) {
    if (isConviteNaoEncontrado(error)) return null;
    throw error;
  }
}

/** Aceita o Convite com a sessão aberta, que precisa ser do e-mail convidado. */
export async function aceitarConvite(token: string): Promise<RespostaAceite> {
  const response = await api.post(`/convites/${encodeURIComponent(token)}/aceite`);
  return respostaAceiteSchema.parse(response.data);
}

/** O Convite não existe, não está aberto nesta Casa, ou o link foi trocado por um reenvio. */
export function isConviteNaoEncontrado(error: unknown): boolean {
  return motivoDaRecusa(error) === codigosDosConvites.conviteNaoEncontrado;
}
