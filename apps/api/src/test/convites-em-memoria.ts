import { createEnvioDeEmailEmMemoria } from "#/email/envio-de-email-em-memoria.ts";
import { createBancoEmMemoria } from "#/modules/casas/repository/banco-em-memoria.ts";
import { createCasasEmMemoria } from "#/modules/casas/repository/casas-em-memoria.ts";
import { createConvitesEmMemoria } from "#/modules/casas/repository/convites-em-memoria.ts";
import type { QuemConvida } from "#/modules/casas/use-cases/convidar.ts";
import { createRelogioFixo } from "#/tempo/relogio-fixo.ts";

/**
 * Os casos de uso dos Convites sobre os adaptadores em memória: a Casa da Praia,
 * administrada pela Ana, o Relógio parado e os e-mails guardados.
 */
export async function montarConvitesEmMemoria() {
  const banco = createBancoEmMemoria();
  banco.usuarios.set("usuario-ana", { nome: "Ana Teste", email: "ana@exemplo.com" });
  const relogio = createRelogioFixo("2026-03-10T12:00:00Z");
  const convites = createConvitesEmMemoria(banco);
  const envioDeEmail = createEnvioDeEmailEmMemoria();
  const casa = await createCasasEmMemoria(banco).criar({
    nome: "Casa da Praia",
    fuso: "America/Sao_Paulo",
    administradorId: "usuario-ana",
    criadaEm: relogio.agora(),
  });
  const quem: QuemConvida = {
    casa: { id: casa.id, nome: casa.nome },
    administrador: { id: "usuario-ana", nome: "Ana Teste" },
  };
  const deps = { convites, envioDeEmail, relogio, baseUrl: "https://gaveta.exemplo.com" };
  return { banco, relogio, convites, envioDeEmail, casa, quem, deps };
}
