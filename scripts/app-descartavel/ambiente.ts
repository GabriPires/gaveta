import { execFileSync } from "node:child_process";
import { mkdirSync } from "node:fs";
import { tmpdir } from "node:os";
import { join, resolve } from "node:path";

/** O endereço do web descartável, que repassa `/api` para a API. */
export const baseUrl = "http://localhost:5198";

export const raiz = resolve(import.meta.dirname, "../..");

/** As variáveis da API e do Vite. Vencem as do `.env`, que é o do desenvolvimento. */
export const variaveis = {
  DATABASE_URL: "postgres://gaveta:gaveta@127.0.0.1:55499/gaveta",
  HOST: "127.0.0.1",
  PORT: "3999",
  BASE_URL: baseUrl,
  BETTER_AUTH_SECRET: "segredo-descartavel-com-32-caracteres-ou-mais",
  SMTP_URL: "smtp://127.0.0.1:51099",
  EMAIL_FROM: "Gaveta <gaveta@exemplo.com>",
  LOG_LEVEL: "warn",
  WEB_DIR: "",
};

/** O docker compose num projeto próprio: nada daqui alcança o banco do desenvolvimento. */
export function compose(...args: string[]): string {
  const arquivos = ["compose.yaml", "scripts/app-descartavel/compose.yaml"];
  return execFileSync(
    "docker",
    ["compose", "-p", "gaveta-descartavel", ...arquivos.flatMap((a) => ["-f", a]), ...args],
    { cwd: raiz, encoding: "utf8", stdio: ["ignore", "pipe", "pipe"] },
  );
}

/** A pasta da semente e das fotos: a do argumento, ou uma temporária fixa. */
export function pastaDeSaida(argumento: string | undefined): string {
  const pasta = resolve(argumento ?? join(tmpdir(), "gaveta-descartavel"));
  mkdirSync(pasta, { recursive: true });
  return pasta;
}
