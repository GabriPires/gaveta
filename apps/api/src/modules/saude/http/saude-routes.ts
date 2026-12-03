import { respostaSaudeSchema } from "@gaveta/shared";
import type { FastifyPluginAsyncZod } from "fastify-type-provider-zod";
import { type Db, pingDb } from "#/db/db.ts";

export function saudeRoutes({ db }: { db: Db }): FastifyPluginAsyncZod {
  return async (app) => {
    app.get(
      "/saude",
      { schema: { response: { 200: respostaSaudeSchema, 503: respostaSaudeSchema } } },
      async (request, reply) => {
        try {
          await pingDb(db);
          return reply.code(200).send({ banco: "ok" });
        } catch (err) {
          request.log.error({ err }, "banco inacessível");
          return reply.code(503).send({ banco: "indisponivel" });
        }
      },
    );
  };
}
