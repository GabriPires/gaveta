// Sobe o Gaveta inteiro num ambiente descartável, com dados fictícios: Postgres e Mailpit em
// containers próprios, a API e o Vite. Fica rodando até o Ctrl+C, que apaga tudo.
//
//   pnpm app-descartavel [pasta]
import { type ChildProcess, execFileSync, spawn } from "node:child_process";
import { writeFileSync } from "node:fs";
import { join } from "node:path";
import { baseUrl, compose, pastaDeSaida, raiz, variaveis } from "./ambiente.ts";
import { semear } from "./semear.ts";

const pasta = pastaDeSaida(process.argv[2]);
const env = { ...process.env, ...variaveis };
const api = join(raiz, "apps/api");
const web = join(raiz, "apps/web");
const processos: ChildProcess[] = [];

let descendo = false;
function descer(codigo: number) {
  if (descendo) return;
  descendo = true;
  for (const processo of processos) processo.kill();
  compose("down", "--volumes");
  process.exit(codigo);
}

function rodar(comando: string, args: string[], cwd: string) {
  const processo = spawn(comando, args, { cwd, env, stdio: ["ignore", "inherit", "inherit"] });
  processo.on("exit", (codigo) => {
    if (descendo) return;
    console.error(`${comando} ${args[0]} parou (código ${codigo}).`);
    descer(1);
  });
  processos.push(processo);
}

async function esperarNoAr() {
  for (let tentativa = 0; tentativa < 100; tentativa += 1) {
    const response = await fetch(`${baseUrl}/api/saude`).catch(() => null);
    if (response?.ok) return;
    await new Promise((resolve) => setTimeout(resolve, 200));
  }
  throw new Error("A API não respondeu em 20 s.");
}

process.on("SIGINT", () => descer(0));
process.on("SIGTERM", () => descer(0));

try {
  // O que sobrou de uma rodada interrompida à força.
  compose("down", "--volumes");
  compose("up", "--detach", "--wait");
  execFileSync("node", ["src/db/migrate.ts"], { cwd: api, env, stdio: "inherit" });
  rodar("node", ["--watch", "src/server.ts"], api);
  rodar("node_modules/.bin/vite", ["--port", "5198", "--strictPort", "--host", "localhost"], web);
  await esperarNoAr();
  writeFileSync(join(pasta, "semente.json"), JSON.stringify(await semear(), null, 2));
  console.log(`No ar em ${baseUrl}. E-mails em http://localhost:58099. Semente em ${pasta}.`);
} catch (error) {
  console.error(error);
  descer(1);
}
