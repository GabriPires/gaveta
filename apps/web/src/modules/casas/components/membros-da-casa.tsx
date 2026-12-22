import type { Casa, Convite, Membro, Papel } from "@gaveta/shared";
import { codigosDasCasas, codigosDosMembros } from "@gaveta/shared";
import { Link } from "@tanstack/react-router";
import { cn } from "cn";
import { EllipsisIcon } from "lucide-react";
import { useState } from "react";
import { motivoDaRecusa } from "@/api/client";
import { type Aviso, AvisoDaVista } from "@/components/aviso-da-vista";
import { Button, buttonVariants } from "@/components/ui/button";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuGroup,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { mensagemDaFalha } from "@/lib/falhas";
import { useMudarPapel, useRemoverMembro } from "@/modules/casas/hooks/use-membros";
import { nomeDoPapel } from "@/modules/casas/nome-do-papel";

/** Por que uma ação sobre o Membro não aconteceu. */
function mensagemDaRecusa(motivo: string, membro: Membro, acao: string): string {
  switch (motivo) {
    case codigosDosMembros.membroNaoEncontrado:
      return `${membro.nome} não está mais na Casa.`;
    case codigosDosMembros.ultimoAdministrador:
      return "A Casa precisa de um Administrador. Torne outro Membro Administrador antes.";
    case codigosDasCasas.soAdministrador:
      return "Você não administra mais esta Casa.";
    default:
      return mensagemDaFalha(motivo, acao);
  }
}

function AcoesDoMembro({
  membro,
  souEu,
  ocupado,
  onPapel,
  onRemover,
}: {
  membro: Membro;
  souEu: boolean;
  ocupado: boolean;
  onPapel: (papel: Papel) => void;
  onRemover: () => void;
}) {
  const outroPapel: Papel = membro.papel === "membro" ? "administrador" : "membro";
  return (
    <DropdownMenu>
      <DropdownMenuTrigger
        aria-label={`Ações de ${membro.nome}`}
        disabled={ocupado}
        className="flex size-10 items-center justify-center rounded-lg outline-none hover:bg-muted focus-visible:ring-3 focus-visible:ring-ring/50 disabled:opacity-50 pointer-coarse:size-touch-target [&_svg]:size-5"
      >
        <EllipsisIcon />
      </DropdownMenuTrigger>
      <DropdownMenuContent align="end" className="w-56">
        <DropdownMenuGroup>
          <DropdownMenuItem className="min-h-10" onClick={() => onPapel(outroPapel)}>
            Tornar {nomeDoPapel[outroPapel]}
          </DropdownMenuItem>
          {/* Quem administra sai da Casa pela seção própria. */}
          {!souEu && (
            <DropdownMenuItem variant="destructive" className="min-h-10" onClick={onRemover}>
              Remover da Casa
            </DropdownMenuItem>
          )}
        </DropdownMenuGroup>
      </DropdownMenuContent>
    </DropdownMenu>
  );
}

function ConviteNaLista({ casaId, convite }: { casaId: string; convite: Convite }) {
  return (
    <li className="flex items-center gap-3 border-b px-4 py-3 last:border-0 max-lg:py-3.5">
      <span
        aria-hidden
        className="size-8 shrink-0 rounded-full border border-dashed border-input"
      />
      <span className="flex min-w-0 flex-1 flex-col">
        <span className="truncate">{convite.email}</span>
        <span className="text-meta text-muted-foreground">
          {convite.situacao === "expirado" ? "Convite expirado" : "Convite esperando resposta"}
        </span>
      </span>
      <Link
        to="/casas/$casaId/convites"
        params={{ casaId }}
        search={{ convite: convite.id }}
        aria-label={`Ver Convite de ${convite.email}`}
        className={cn(
          buttonVariants({ variant: "link" }),
          "shrink-0 px-0 pointer-coarse:min-h-touch-target",
        )}
      >
        Ver Convite
      </Link>
    </li>
  );
}

/**
 * Os Membros da Casa com o papel de cada um e, para o Administrador, o menu que
 * promove, rebaixa e remove, e os Convites que esperam resposta. O último
 * Administrador não tem ações sobre si mesmo.
 */
export function MembrosDaCasa({
  casa,
  membros,
  convites,
  usuarioId,
}: {
  casa: Casa;
  membros: Membro[];
  convites: Convite[];
  /** Quem está vendo a tela. */
  usuarioId: string;
}) {
  const mudarPapel = useMudarPapel(casa.id);
  const remover = useRemoverMembro(casa.id);
  const [removendo, setRemovendo] = useState<string | null>(null);
  const [aviso, setAviso] = useState<Aviso | null>(null);
  const ocupado = mudarPapel.isPending || remover.isPending;

  const administro = casa.papel === "administrador";
  const outroAdministra = membros.some(
    (membro) => membro.papel === "administrador" && membro.usuarioId !== usuarioId,
  );

  const avisar = (texto: string, falha = false) => setAviso({ chave: "membros", texto, falha });
  const onPapel = (membro: Membro, papel: Papel) => {
    setAviso(null);
    mudarPapel.mutate(
      { usuarioId: membro.usuarioId, papel },
      {
        onSuccess: ({ nome }) => avisar(`${nome} agora é ${nomeDoPapel[papel]}.`),
        onError: (error) =>
          avisar(mensagemDaRecusa(motivoDaRecusa(error), membro, "mudar o papel"), true),
      },
    );
  };
  const onRemover = (membro: Membro) => {
    setAviso(null);
    remover.mutate(membro.usuarioId, {
      onSuccess: () => avisar(`${membro.nome} não está mais na Casa. Os registros continuam nela.`),
      onError: (error) =>
        avisar(mensagemDaRecusa(motivoDaRecusa(error), membro, "remover o Membro"), true),
      onSettled: () => setRemovendo(null),
    });
  };

  return (
    <div className="flex flex-col gap-4">
      <AvisoDaVista aviso={aviso} />
      <ul className="overflow-hidden bg-card max-lg:-mx-4 max-lg:border-y lg:rounded-[0.2rem] lg:ring-1 lg:ring-border">
        {membros.map((membro) => {
          const souEu = membro.usuarioId === usuarioId;
          return (
            <li
              key={membro.usuarioId}
              className="flex flex-col gap-3 border-b px-4 py-3 last:border-0 max-lg:py-3.5"
            >
              <div className="flex min-h-10 items-center gap-3">
                <span
                  aria-hidden
                  className="flex size-8 shrink-0 items-center justify-center rounded-full bg-secondary text-[0.8rem] font-bold"
                >
                  {membro.nome.trim().charAt(0).toUpperCase()}
                </span>
                <span className="flex min-w-0 flex-1 flex-col">
                  <span className="truncate font-[620]">
                    {membro.nome}
                    {souEu && <span className="font-normal text-muted-foreground"> (você)</span>}
                  </span>
                  <span className="truncate text-meta text-muted-foreground">{membro.email}</span>
                </span>
                <span
                  className={cn(
                    "shrink-0 text-meta",
                    mudarPapel.isPending &&
                      mudarPapel.variables.usuarioId === membro.usuarioId &&
                      "opacity-50",
                  )}
                >
                  {nomeDoPapel[membro.papel]}
                </span>
                {administro &&
                  (souEu && !outroAdministra ? (
                    <span aria-hidden className="w-10 pointer-coarse:w-touch-target" />
                  ) : (
                    <AcoesDoMembro
                      membro={membro}
                      souEu={souEu}
                      ocupado={ocupado}
                      onPapel={(papel) => onPapel(membro, papel)}
                      onRemover={() => setRemovendo(membro.usuarioId)}
                    />
                  ))}
              </div>
              {administro && removendo === membro.usuarioId && (
                <div className="flex flex-col gap-3 rounded-[0.2rem] bg-muted px-4 py-3">
                  <p className="text-[0.95rem]">
                    Remover <strong className="font-[620]">{membro.nome}</strong> da Casa? Os
                    registros que essa pessoa criou continuam nela.
                  </p>
                  <div className="flex gap-2">
                    <Button
                      variant="destructive"
                      disabled={remover.isPending}
                      onClick={() => onRemover(membro)}
                    >
                      {remover.isPending ? "Removendo…" : "Remover"}
                    </Button>
                    <Button
                      variant="ghost"
                      disabled={remover.isPending}
                      onClick={() => setRemovendo(null)}
                    >
                      Cancelar
                    </Button>
                  </div>
                </div>
              )}
            </li>
          );
        })}
        {administro &&
          convites.map((convite) => (
            <ConviteNaLista key={convite.id} casaId={casa.id} convite={convite} />
          ))}
      </ul>
      {administro && (
        <Link
          to="/casas/$casaId/convites"
          params={{ casaId: casa.id }}
          search={{ convidar: true }}
          className={cn(
            buttonVariants({ size: "lg" }),
            "h-10 self-start max-lg:h-11 max-lg:w-full",
          )}
        >
          Convidar
        </Link>
      )}
    </div>
  );
}
