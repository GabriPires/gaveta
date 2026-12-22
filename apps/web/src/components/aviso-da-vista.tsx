import { useLocation } from "@tanstack/react-router";
import { useState } from "react";

/** O que acabou de acontecer, dito na tela em que a pessoa chega. */
export interface AvisoDeChegada {
  texto: string;
  falha?: boolean;
}

declare module "@tanstack/react-router" {
  interface HistoryState {
    aviso?: AvisoDeChegada;
  }
}

/**
 * O aviso que veio com a navegação (`navigate({ ..., state: { aviso } })`), de uma
 * tela para outra. É daquela visita: a próxima navegação já chega sem ele.
 */
export function useAvisoDeChegada(): AvisoDeChegada | null {
  return useLocation({ select: ({ state }) => state.aviso ?? null });
}

/** O aviso do que acabou de acontecer, preso à vista em que aparece. */
export interface Aviso extends AvisoDeChegada {
  /** A chave da vista em que o aviso aparece. Some quando a pessoa sai dela. */
  chave: string;
}

/**
 * O aviso da vista aberta (a lista, um registro, um formulário). Quem avisa
 * diz para qual vista é, em geral a de destino de uma navegação; ao sair dela,
 * o aviso some.
 */
export function useAvisoDaVista(chaveDaVista: string) {
  const [aviso, setAviso] = useState<Aviso | null>(null);
  const [chaveAnterior, setChaveAnterior] = useState(chaveDaVista);
  if (chaveAnterior !== chaveDaVista) {
    // Saiu da vista: o aviso dela não vale para a próxima.
    setChaveAnterior(chaveDaVista);
    if (aviso && aviso.chave !== chaveDaVista) setAviso(null);
  }
  return { aviso: aviso?.chave === chaveDaVista ? aviso : null, avisar: setAviso };
}

export function AvisoDaVista({ aviso }: { aviso: AvisoDeChegada | null }) {
  if (!aviso) return null;
  return aviso.falha ? (
    <p role="alert" className="rounded-[0.2rem] bg-muted px-3 py-2.5 text-meta text-destructive">
      {aviso.texto}
    </p>
  ) : (
    <p role="status" className="rounded-[0.2rem] bg-muted px-3 py-2.5 text-meta">
      {aviso.texto}
    </p>
  );
}
