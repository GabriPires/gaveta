---
name: ver-no-app
description: Sobe o Gaveta de verdade (API, Postgres, e-mail e web) num ambiente descartável com dados fictícios, e percorre as telas num Chrome por script. Use para fotografar protótipos e telas, conferir um fluxo inteiro fora dos testes, ou medir largura e alvo de toque no celular.
---

# Ver no app

O ambiente tem portas, containers e banco próprios. O do desenvolvimento (`docker compose` e `.env`) fica intocado.

## 1. Suba

Rode em segundo plano, com uma pasta sua para a semente e as fotos:

```sh
node scripts/app-descartavel/subir.ts <pasta>
```

Está no ar quando a saída diz "No ar em http://localhost:5198". O web e a API recarregam a cada edição, então suba uma vez e continue editando.

Os dados de partida e os Usuários (Ana, Bruno e Carla) estão em `scripts/app-descartavel/semear.ts`. Uma tela nova que precisa de outros registros os acrescenta ali.

## 2. Percorra

Escreva os passos num arquivo da mesma pasta, fora do repositório:

```ts
export default async (nav) => {
  const casa = `/casas/${nav.semente.casas.praia}`;
  await nav.tela("celular");
  await nav.entrarComo("Ana");
  await nav.abrir(`${casa}/administracao`, "Nome e fuso");
  await nav.foto("casa-celular");
  console.log(await nav.larguraSobra(), await nav.alvosPequenos());
};
```

```sh
node scripts/app-descartavel/navegar.ts <pasta>/passos.ts <pasta>
```

O que o `nav` sabe fazer está no `criarNavegador`, em `scripts/app-descartavel/navegar.ts`. Um passo que falha deixa a tela em `<pasta>/falha.png`.

A conferência termina quando cada tela que mudou foi aberta como `desktop` e como `celular`, você olhou as fotos, a largura não sobra, nenhum alvo é pequeno no celular e o console não tem erros.

## 3. Desça

Encerre o `subir.ts` (Ctrl+C, ou pare a tarefa): ele apaga os containers e o banco. Se ele morreu à força, o próximo `subir.ts` limpa o que sobrou.
