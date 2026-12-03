import { z } from "zod";

/** Toda variável daqui aparece no .env.example da raiz. */
export const envSchema = z.object({
  DATABASE_URL: z.url({ protocol: /^postgres(ql)?$/ }),
  HOST: z.string().min(1).default("0.0.0.0"),
  PORT: z.coerce.number().int().min(1).max(65535).default(3000),
  LOG_LEVEL: z.enum(["fatal", "error", "warn", "info", "debug", "trace", "silent"]).default("info"),
});

export type Env = z.infer<typeof envSchema>;

/** Valida o ambiente. Falha com uma mensagem que nomeia cada variável ausente ou inválida. */
export function loadEnv(source: Record<string, string | undefined>): Env {
  const result = envSchema.safeParse(source);
  if (result.success) return result.data;

  const problemas = result.error.issues.map((issue) => {
    const nome = issue.path.join(".");
    const motivo = source[nome] === undefined ? "não definida" : issue.message;
    return `  - ${nome}: ${motivo}`;
  });
  throw new Error(`Variáveis de ambiente inválidas:\n${problemas.join("\n")}`);
}

/** Para os pontos de entrada: com o ambiente inválido, diz o porquê e encerra o processo. */
export function loadEnvOrExit(source: Record<string, string | undefined>): Env {
  try {
    return loadEnv(source);
  } catch (error) {
    console.error(error instanceof Error ? error.message : error);
    process.exit(1);
  }
}
