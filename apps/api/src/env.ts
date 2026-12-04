import { z } from "zod";

/** Toda variável daqui aparece no .env.example da raiz. */
export const envSchema = z.object({
  DATABASE_URL: z.url({ protocol: /^postgres(ql)?$/ }),
  HOST: z.string().min(1).default("0.0.0.0"),
  PORT: z.coerce.number().int().min(1).max(65535).default(3000),
  LOG_LEVEL: z.enum(["fatal", "error", "warn", "info", "debug", "trace", "silent"]).default("info"),
  /**
   * O endereço que se abre no navegador, sem barra no fim. Os links dos e-mails
   * apontam para ele, e o cookie de sessão só leva a marca Secure quando ele é
   * https (ADR 0004).
   */
  BASE_URL: z.url({ protocol: /^https?$/ }).transform((url) => url.replace(/\/+$/, "")),
  /** Assina as sessões e os links de confirmação do Better Auth (ADR 0008). */
  BETTER_AUTH_SECRET: z.string().min(32),
  /** O servidor de envio de e-mail: o Mailpit no desenvolvimento, o Gmail na instância de uso. */
  SMTP_URL: z.url({ protocol: /^smtps?$/ }),
  /** O remetente dos e-mails do Gaveta. */
  EMAIL_FROM: z.string().min(1),
  /** Em branco, a API não serve o web (no desenvolvimento, quem serve é o Vite). */
  WEB_DIR: z
    .string()
    .optional()
    .transform((value) => value || undefined),
});

export type Env = z.infer<typeof envSchema>;

/** Valida o ambiente. Falha com uma mensagem que nomeia cada variável ausente ou inválida. */
export function loadEnv(source: Record<string, string | undefined>): Env {
  const result = envSchema.safeParse(source);
  if (result.success) return result.data;

  const problems = result.error.issues.map((issue) => {
    const name = issue.path.join(".");
    const reason = source[name] === undefined ? "não definida" : issue.message;
    return `  - ${name}: ${reason}`;
  });
  throw new Error(`Variáveis de ambiente inválidas:\n${problems.join("\n")}`);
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
