import { type Casa, type Comodo, type Compra, semComodo } from "@gaveta/shared";
import { Link, useNavigate } from "@tanstack/react-router";
import { ArrowLeftIcon, ChevronRightIcon, PencilIcon } from "lucide-react";
import { useState } from "react";
import { AvisoDaVista, useAvisoDeChegada } from "@/components/aviso-da-vista";
import { botaoDoCabecalho, CabecalhoDoCelular } from "@/components/celular";
import { LinkBotao } from "@/components/link-botao";
import { ListaDeDetalhe } from "@/components/lista-de-detalhe";
import { Button } from "@/components/ui/button";
import { frasesDaAutoria } from "@/lib/autoria";
import { dataDoCarimbo } from "@/lib/datas";
import { reais } from "@/lib/dinheiro";
import { useNoDesktop } from "@/lib/tela";
import { quantosBens } from "@/modules/bens/busca-dos-bens";
import { marcaEModelo } from "@/modules/bens/campos-do-bem";
import { ExclusaoDaCompra } from "@/modules/compras/components/exclusao-da-compra";
import { FormularioDaCompra } from "@/modules/compras/components/formulario-da-compra";
import { useSairDaCompra } from "@/modules/compras/hooks/use-sair-da-compra";
import { emParcelas, nomeDaForma } from "@/modules/compras/pagamento";
import { compraAusente } from "@/modules/compras/saida-da-compra";

/**
 * A Compra aberta (a variante A do ticket #11, "Folha inteira"): a loja, os
 * Bens que vieram nela com o valor total no pé, e como foi paga.
 */
export function CompraPage({
  casa,
  compra,
  comodos,
  editando,
}: {
  casa: Casa;
  compra: Compra;
  comodos: Comodo[];
  editando: boolean;
}) {
  const navigate = useNavigate();
  const aviso = useAvisoDeChegada();
  const noDesktop = useNoDesktop();
  const [confirmando, setConfirmando] = useState(false);
  const aqui = {
    to: "/casas/$casaId/compras/$compraId",
    params: { casaId: casa.id, compraId: compra.id },
  } as const;
  const sairDaCompra = useSairDaCompra(casa.id, compra.id);

  if (editando) {
    return (
      <FormularioDaCompra
        casa={casa}
        comodos={comodos}
        compra={compra}
        cancelar={aqui}
        onSalva={() =>
          navigate({
            ...aqui,
            search: {},
            state: { aviso: { texto: "Alterações salvas." } },
            replace: true,
          })
        }
        onForaDaCasa={() => sairDaCompra(compraAusente)}
      />
    );
  }

  const acoes = (
    <div className="flex gap-2">
      <LinkBotao
        {...aqui}
        search={{ editar: true }}
        variant="outline"
        size="lg"
        className="h-10 px-4 max-lg:h-11 max-lg:flex-1"
      >
        <PencilIcon data-icon="inline-start" />
        Editar
      </LinkBotao>
      <Button
        variant="ghost"
        size="lg"
        className="h-10 text-destructive max-lg:h-11"
        onClick={() => setConfirmando(true)}
      >
        Excluir
      </Button>
    </div>
  );
  const exclusao = (
    <ExclusaoDaCompra
      casaId={casa.id}
      compra={compra}
      onExcluida={() =>
        sairDaCompra({
          texto: `Compra excluída: ${compra.loja}, com ${quantosBens(compra.bens.length)}.`,
        })
      }
      onForaDaCasa={() => sairDaCompra(compraAusente)}
      onCancelar={() => setConfirmando(false)}
    />
  );
  const parcelas = emParcelas(compra.parcelas, compra.valorTotal);
  return (
    <div className="flex flex-col gap-7 px-4 py-6 lg:gap-8 lg:px-10 lg:py-8">
      <CabecalhoDoCelular>
        <Link
          to="/casas/$casaId/bens"
          params={{ casaId: casa.id }}
          aria-label="Voltar para os Bens"
          className={botaoDoCabecalho}
        >
          <ArrowLeftIcon />
        </Link>
        <span className="truncate font-[650]">Compra</span>
      </CabecalhoDoCelular>
      <AvisoDaVista aviso={aviso} />
      <header className="flex items-start justify-between gap-6">
        <div className="flex min-w-0 flex-col gap-1">
          <h1 className="text-display break-words max-lg:text-[1.75rem]">{compra.loja}</h1>
          <div className="flex flex-col text-meta text-muted-foreground">
            <span>Compra de {dataDoCarimbo(compra.data)}</span>
            {frasesDaAutoria(compra.autoria, "Cadastrada", "Alterada").map((frase) => (
              <span key={frase}>{frase}</span>
            ))}
          </div>
        </div>
        {noDesktop && !confirmando && acoes}
      </header>
      {noDesktop && confirmando && exclusao}
      <div className="grid items-start gap-7 lg:max-w-5xl lg:grid-cols-[minmax(0,1fr)_20rem] lg:gap-10">
        <section className="flex min-w-0 flex-col gap-3">
          <h2 id="titulo-dos-bens" className="text-title">
            Bens desta Compra
          </h2>
          <div className="overflow-hidden bg-card max-lg:-mx-4 max-lg:border-y lg:rounded-[0.2rem] lg:ring-1 lg:ring-border">
            <ul aria-labelledby="titulo-dos-bens">
              {compra.bens.map((bem) => (
                <li key={bem.id} className="border-b last:border-0">
                  <Link
                    to="/casas/$casaId/bens"
                    params={{ casaId: casa.id }}
                    search={{ comodo: bem.comodo?.id ?? semComodo, bem: bem.id }}
                    className="flex w-full items-center gap-4 px-4 py-3 outline-none hover:bg-muted focus-visible:bg-muted max-lg:py-3.5"
                  >
                    <span className="flex min-w-0 flex-1 flex-col">
                      <span className="truncate font-[620]">{bem.nome}</span>
                      <span className="truncate text-meta text-muted-foreground">
                        {[bem.comodo?.nome ?? "Sem Cômodo", marcaEModelo(bem)]
                          .filter(Boolean)
                          .join(" · ")}
                      </span>
                    </span>
                    <span className="shrink-0">{bem.valor === null ? "—" : reais(bem.valor)}</span>
                    <ChevronRightIcon className="size-4 shrink-0 text-muted-foreground" />
                  </Link>
                </li>
              ))}
            </ul>
            {/* O total no pé da lista, como num livro-caixa (DESIGN.md, Totais). */}
            <p className="flex items-baseline justify-between gap-4 border-t-[3px] border-double border-foreground/25 px-4 py-3">
              <span className="text-meta text-muted-foreground">Valor total</span>
              <span className="font-[700]">{reais(compra.valorTotal)}</span>
            </p>
          </div>
        </section>
        <section className="flex flex-col gap-3">
          <h2 className="text-title">Pagamento</h2>
          <ListaDeDetalhe
            linhas={[
              ["Forma", nomeDaForma(compra.formaDePagamento)],
              ...(parcelas ? [["Parcelas", parcelas] satisfies [string, string]] : []),
            ]}
          />
        </section>
      </div>
      {!noDesktop && (confirmando ? exclusao : acoes)}
    </div>
  );
}
