import { createContext, useContext } from "react";
import { createPortal } from "react-dom";

/** Onde o cabeçalho próprio de uma tela entra, no celular. A casca da Casa o fornece. */
export const LugarDoCabecalhoDoCelular = createContext<HTMLElement | null>(null);

/**
 * Troca o cabeçalho pardo do celular pelo da tela: em telas de detalhe e de
 * cadastro, voltar ou cancelar e o título (DESIGN.md). No desktop, não aparece.
 */
export function CabecalhoDoCelular({ children }: { children: React.ReactNode }) {
  const lugar = useContext(LugarDoCabecalhoDoCelular);
  return lugar ? createPortal(children, lugar) : null;
}

/** Os botões de ícone do cabeçalho do celular, como voltar, com o alvo de 2.75rem. */
export const botaoDoCabecalho =
  "flex size-11 shrink-0 items-center justify-center rounded-sm outline-none hover:bg-sidebar-accent focus-visible:ring-3 focus-visible:ring-sidebar-ring/50 [&_svg]:size-5";

/**
 * No celular, a ação principal fica fixa no pé, de largura cheia (DESIGN.md). A
 * classe `rodape-do-celular` marca a tela: a barra inferior some enquanto ela
 * está aberta.
 */
export const rodapeDoCelular =
  "rodape-do-celular max-lg:fixed max-lg:inset-x-0 max-lg:bottom-0 max-lg:z-20 max-lg:border-t max-lg:bg-card max-lg:p-3";
