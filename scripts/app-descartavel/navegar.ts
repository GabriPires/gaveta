// Percorre o app descartável num Chrome sem janela, com os passos de um arquivo:
//
//   node scripts/app-descartavel/navegar.ts <passos.ts> [pasta]
//
// O arquivo exporta por padrão uma função que recebe o `Navegador`.
import { spawn } from "node:child_process";
import { mkdtempSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join, resolve } from "node:path";
import { pathToFileURL } from "node:url";
import { baseUrl, pastaDeSaida } from "./ambiente.ts";
import type { Nome, Semente } from "./semear.ts";

/** O que o protocolo de depuração manda: a resposta de um comando, ou um evento da página. */
interface Mensagem {
  id?: number;
  method?: string;
  params?: {
    type?: string;
    args?: { value?: unknown; description?: string }[];
    exceptionDetails?: Excecao;
  };
  result?: unknown;
  error?: { message: string };
}

interface Excecao {
  text: string;
  exception?: { description?: string };
}

const esperar = (ms: number) => new Promise((resolve) => setTimeout(resolve, ms));

/** Abre o Chrome e fala com ele pelo protocolo de depuração. */
async function abrirChrome() {
  const perfil = mkdtempSync(join(tmpdir(), "gaveta-chrome-"));
  const chrome = spawn(
    process.env.CHROME ?? "google-chrome",
    [
      "--headless=new",
      "--remote-debugging-port=0",
      `--user-data-dir=${perfil}`,
      "--no-first-run",
      "--hide-scrollbars",
      "about:blank",
    ],
    { stdio: "ignore" },
  );

  const acharPagina = async () => {
    const [porta] = readFileSync(join(perfil, "DevToolsActivePort"), "utf8").split("\n");
    const response = await fetch(`http://127.0.0.1:${porta}/json`);
    const alvos = (await response.json()) as { type: string; webSocketDebuggerUrl: string }[];
    return alvos.find((alvo) => alvo.type === "page")?.webSocketDebuggerUrl;
  };
  let endereco: string | undefined;
  for (let tentativa = 0; tentativa < 60 && !endereco; tentativa += 1) {
    await esperar(150);
    endereco = await acharPagina().catch(() => undefined);
  }
  if (!endereco) throw new Error("O Chrome não abriu.");

  const ws = new WebSocket(endereco);
  await new Promise((resolve) => ws.addEventListener("open", resolve, { once: true }));
  const respostas = new Map<number, (mensagem: Mensagem) => void>();
  const erros = new Set<string>();
  ws.addEventListener("message", ({ data }) => {
    const mensagem = JSON.parse(String(data)) as Mensagem;
    if (mensagem.id) respostas.get(mensagem.id)?.(mensagem);
    const { type, args = [], exceptionDetails } = mensagem.params ?? {};
    if (mensagem.method === "Runtime.exceptionThrown" && exceptionDetails) {
      erros.add(exceptionDetails.exception?.description ?? exceptionDetails.text);
    }
    if (mensagem.method === "Runtime.consoleAPICalled" && type === "error") {
      erros.add(args.map((arg) => arg.value ?? arg.description).join(" "));
    }
  });
  let ultimoId = 0;
  const cdp = <T = unknown>(method: string, params: object = {}) =>
    new Promise<T>((resolve, reject) => {
      ultimoId += 1;
      respostas.set(ultimoId, ({ result, error }) =>
        error ? reject(new Error(`${method}: ${error.message}`)) : resolve(result as T),
      );
      ws.send(JSON.stringify({ id: ultimoId, method, params }));
    });

  const fechar = async () => {
    ws.close();
    const saiu = new Promise((resolve) => chrome.once("exit", resolve));
    chrome.kill();
    await saiu;
    rmSync(perfil, { recursive: true, force: true, maxRetries: 5 });
  };
  await Promise.all(["Page", "Runtime", "Network"].map((dominio) => cdp(`${dominio}.enable`)));
  return { cdp, erros, fechar };
}

function criarNavegador(
  cdp: Awaited<ReturnType<typeof abrirChrome>>["cdp"],
  semente: Semente,
  pasta: string,
) {
  /** Avalia uma expressão na página. */
  const js = async <T = unknown>(expression: string): Promise<T> => {
    const { result, exceptionDetails } = await cdp<{
      result: { value: T };
      exceptionDetails?: Excecao;
    }>("Runtime.evaluate", {
      expression,
      awaitPromise: true,
      returnByValue: true,
    });
    if (exceptionDetails) throw new Error(exceptionDetails.exception?.description ?? expression);
    return result.value;
  };
  const ate = async (condicao: string, oQue: string) => {
    for (let tentativa = 0; tentativa < 60; tentativa += 1) {
      if (await js(condicao)) return;
      await esperar(100);
    }
    const tela = await js("document.body.innerText.slice(0, 400)");
    throw new Error(`Não apareceu: ${oQue}. Na tela:\n${tela}`);
  };
  const controle = (nome: string) =>
    `[...document.querySelectorAll('button, a, label, [role=menuitem], [role=checkbox]')]
      .filter((e) => e.offsetParent && !e.disabled)
      .findLast((e) => (e.getAttribute('aria-label') ?? e.innerText).trim() === ${JSON.stringify(nome)})`;

  return {
    semente,
    js,
    /** O tamanho da tela. No celular, com toque. */
    tela: async (qual: "desktop" | "celular") => {
      const celular = qual === "celular";
      const [width, height] = celular ? [390, 844] : [1440, 900];
      await cdp("Emulation.setDeviceMetricsOverride", {
        width,
        height,
        deviceScaleFactor: 1,
        mobile: celular,
      });
      await cdp("Emulation.setTouchEmulationEnabled", { enabled: celular });
    },
    /** Troca a sessão do navegador pela do Usuário. */
    entrarComo: async (nome: Nome) => {
      await cdp("Network.clearBrowserCookies");
      for (const par of semente.cookies[nome].split("; ")) {
        const igual = par.indexOf("=");
        await cdp("Network.setCookie", {
          url: baseUrl,
          name: par.slice(0, igual),
          value: par.slice(igual + 1),
          httpOnly: true,
        });
      }
    },
    /** Abre o endereço e espera o texto aparecer. */
    abrir: async (path: string, texto: string) => {
      await cdp("Page.navigate", { url: baseUrl + path });
      await ate(`document.body?.innerText.includes(${JSON.stringify(texto)})`, texto);
      await esperar(250);
    },
    /** Espera o texto aparecer. */
    texto: (texto: string) =>
      ate(`document.body.innerText.includes(${JSON.stringify(texto)})`, texto),
    /** Clica no controle com este nome (o `aria-label` ou o texto). Com mais de um, o último. */
    clicar: async (nome: string) => {
      await ate(`!!(${controle(nome)})`, `o controle "${nome}"`);
      const [x, y] = await js<[number, number]>(`(() => {
        const e = ${controle(nome)};
        e.scrollIntoView({ block: 'center' });
        const r = e.getBoundingClientRect();
        return [r.x + r.width / 2, r.y + r.height / 2];
      })()`);
      for (const type of ["mousePressed", "mouseReleased"]) {
        await cdp("Input.dispatchMouseEvent", { type, x, y, button: "left", clickCount: 1 });
      }
      await esperar(250);
    },
    /** Escreve no campo com este id, no lugar do que havia. */
    digitar: async (id: string, texto: string) => {
      const campo = `document.getElementById(${JSON.stringify(id)})`;
      await js(`${campo}.focus(), ${campo}.select?.()`);
      await cdp("Input.insertText", { text: texto });
    },
    /** Fotografa a página inteira em `<pasta>/<nome>.png`. */
    foto: async (nome: string) => {
      const [width, height] = await js<[number, number]>(`(scrollTo(0, 0),
        [innerWidth, Math.max(innerHeight, Math.min(document.documentElement.scrollHeight, 2400))])`);
      const { data } = await cdp<{ data: string }>("Page.captureScreenshot", {
        captureBeyondViewport: true,
        clip: { x: 0, y: 0, width, height, scale: 1 },
      });
      writeFileSync(join(pasta, `${nome}.png`), Buffer.from(data, "base64"));
    },
    /** Quantos pixels a página passa da largura da tela. O certo é 0. */
    larguraSobra: () => js<number>("document.documentElement.scrollWidth - innerWidth"),
    /** Os controles visíveis com menos de 2.75rem de altura, que não servem para o toque. */
    alvosPequenos: () =>
      js<
        { nome: string; altura: number }[]
      >(`[...document.querySelectorAll('button, a, input, select, [role=menuitem]')]
        .filter((e) => e.offsetParent)
        .map((e) => ({
          nome: (e.getAttribute('aria-label') ?? (e.innerText || e.id)).trim(),
          altura: Math.round(e.getBoundingClientRect().height),
        }))
        .filter(({ altura }) => altura < 44)`),
  };
}

export type Navegador = ReturnType<typeof criarNavegador>;

const [arquivo, argumentoDaPasta] = process.argv.slice(2);
if (!arquivo) {
  console.error("Uso: node scripts/app-descartavel/navegar.ts <passos.ts> [pasta]");
  process.exit(1);
}
const pasta = pastaDeSaida(argumentoDaPasta);
const semente: Semente = JSON.parse(readFileSync(join(pasta, "semente.json"), "utf8"));
const { default: passos } = await import(pathToFileURL(resolve(arquivo)).href);

const { cdp, erros, fechar } = await abrirChrome();
const navegador = criarNavegador(cdp, semente, pasta);
try {
  await passos(navegador);
  console.log("Passos concluídos.");
} catch (error) {
  console.error(error instanceof Error ? error.message : error);
  await navegador.foto("falha").catch(() => {});
  process.exitCode = 1;
} finally {
  console.log("Erros no console:", erros.size > 0 ? [...erros] : "nenhum");
  await fechar();
}
