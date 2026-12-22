import { useSyncExternalStore } from "react";

// O `lg` do Tailwind, onde a lateral aparece e a tela passa a ser a do desktop.
const desktop = "(min-width: 64rem)";

function acompanhar(aoMudar: () => void) {
  const media = window.matchMedia(desktop);
  media.addEventListener("change", aoMudar);
  return () => media.removeEventListener("change", aoMudar);
}

/**
 * Se a tela é a do desktop. Só para o que muda de estrutura entre o desktop e o
 * celular, como uma tabela que vira lista: o que muda de aparência fica no CSS.
 */
export function useNoDesktop(): boolean {
  return useSyncExternalStore(acompanhar, () => window.matchMedia(desktop).matches);
}
