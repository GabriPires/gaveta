import type { FastifyRequest } from "fastify";

/**
 * A requisição como os logs guardam, com o endereço que pode ficar neles: sem
 * os tokens dos links dos e-mails (o da confirmação, o do Convite), que valem
 * uma entrada no Gaveta.
 */
export function requisicaoNosLogs(request: FastifyRequest, url: string | undefined) {
  return { method: request.method, url, host: request.host, remoteAddress: request.ip };
}
