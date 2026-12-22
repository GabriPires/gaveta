// Confere a regra "cada teste fica ao lado do arquivo que testa" (CLAUDE.md): todo caso de uso tem
// o seu teste, e todo teste tem o arquivo que testa. Roda no `pnpm lint` e no CI.
import { existsSync, globSync } from "node:fs";

const codigo = globSync("{apps,packages}/*/src/**/*.{ts,tsx}");
const isTeste = (arquivo: string) => /\.test\.tsx?$/.test(arquivo);
const semExtensao = (arquivo: string) => arquivo.replace(/(\.test)?\.tsx?$/, "");
const existe = (base: string, sufixo = "") =>
  existsSync(`${base}${sufixo}.ts`) || existsSync(`${base}${sufixo}.tsx`);

const falhas = codigo.flatMap((arquivo) => {
  const base = semExtensao(arquivo);
  if (isTeste(arquivo)) {
    return existe(base) ? [] : [`${arquivo}: não há arquivo com esse nome ao lado do teste.`];
  }
  return arquivo.includes("/use-cases/") && !existe(base, ".test")
    ? [`${arquivo}: o caso de uso não tem teste ao lado.`]
    : [];
});

if (falhas.length > 0) {
  console.error(falhas.join("\n"));
  process.exit(1);
}
