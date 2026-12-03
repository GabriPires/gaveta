import { respostaSaudeSchema } from "@gaveta/shared";
import type { FastifyPluginAsyncZod } from "fastify-type-provider-zod";

export function saudeRoutes({
  checkDatabase,
}: {
  checkDatabase: () => Promise<void>;
}): FastifyPluginAsyncZod {
  return async (app) => {
    app.get(
      "/saude",
      { schema: { response: { 200: respostaSaudeSchema, 503: respostaSaudeSchema } } },
      async (request, reply) => {
        try {
          await checkDatabase();
          return reply.code(200).send({ banco: "ok" });
        } catch (err) {
          request.log.error({ err }, "banco inacessível");
          return reply.code(503).send({ banco: "indisponivel" });
        }
      },
    );
  };
}
