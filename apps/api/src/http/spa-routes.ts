import { access } from "node:fs/promises";
import { join } from "node:path";
import fastifyStatic from "@fastify/static";
import type { FastifyPluginAsync, FastifyRequest } from "fastify";

const apiPath = /^\/api(?:[/?]|$)/;

/**
 * O navegador abrindo uma tela do SPA, como `/bens/123`. Um arquivo que falta
 * (um script de um build antigo, uma imagem) não pede HTML, e recebe 404.
 */
function isPageNavigation(request: FastifyRequest): boolean {
  return (
    request.method === "GET" &&
    !apiPath.test(request.url) &&
    (request.headers.accept ?? "").includes("text/html")
  );
}

/** Serve o web compilado em `/` (ADR 0006). */
export function spaRoutes({ webDir }: { webDir: string }): FastifyPluginAsync {
  return async (app) => {
    // Sem o index.html, toda tela responderia 404: melhor não subir.
    await access(join(webDir, "index.html")).catch(() => {
      throw new Error(`O web compilado não está em ${webDir}: falta o index.html.`);
    });

    await app.register(fastifyStatic, { root: webDir });

    app.setNotFoundHandler((request, reply) => {
      // As telas do SPA não existem como arquivo: quem as resolve é o roteador do web.
      if (isPageNavigation(request)) return reply.sendFile("index.html");

      // O mesmo 404 que o Fastify dá sem o SPA.
      return reply.code(404).send({
        message: `Route ${request.method}:${request.url} not found`,
        error: "Not Found",
        statusCode: 404,
      });
    });
  };
}
