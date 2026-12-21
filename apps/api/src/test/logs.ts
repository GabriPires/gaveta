import { Writable } from "node:stream";
import { pino } from "pino";

/** Um logger que guarda tudo o que escreve, a partir do nível info, para o teste ler os logs. */
export function capturarLogs() {
  const linhas: string[] = [];
  const destino = new Writable({
    write(chunk, _encoding, done) {
      linhas.push(String(chunk));
      done();
    },
  });
  return { logger: pino({ level: "info" }, destino), logs: () => linhas.join("") };
}
