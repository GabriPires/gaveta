let desktop = true;

/**
 * O `matchMedia`, que o jsdom não tem. As telas só perguntam por ele se estão
 * no desktop (`lib/tela.ts`), e nos testes estão, menos depois de `noCelular()`.
 */
export function simularTela() {
  desktop = true;
  window.matchMedia = (media) =>
    Object.assign(new EventTarget(), {
      matches: desktop,
      media,
      onchange: null,
      addListener() {},
      removeListener() {},
    }) as MediaQueryList;
}

/** Abre as próximas telas do teste no celular. */
export function noCelular() {
  desktop = false;
}
