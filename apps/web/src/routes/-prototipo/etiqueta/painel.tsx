// PROTÓTIPO (ticket #4), direção B: Painel de Pendências.
import { cn } from "cn";
import { Button } from "@/components/ui/button";
import { pagas, pendenciasDeContas, pendenciasDeGarantias } from "../dados";
import { brl, data, diaMes } from "../formato";
import { Casca, Titulo, TituloDeSecao } from "./casca";
import { ReguaMini, SetaDaConta, SetaDoBem } from "./regua";

export function PainelEtiqueta() {
  return <Casca secao="painel" celular={<Celular />} desktop={<Desktop />} />;
}

const contagem = [
  { rotulo: "Vencem em até 3 dias", total: 1, cor: "var(--nota-d)", largura: 58 },
  { rotulo: "Vencem hoje", total: 1, cor: "var(--nota-e)", largura: 70 },
  { rotulo: "Atrasadas", total: 1, cor: "var(--nota-f)", largura: 82, claro: true },
];

/** A etiqueta da Casa: quantas Pendências há em cada faixa. */
function EtiquetaDaCasa() {
  return (
    <figure className="border-2 border-foreground bg-card">
      <figcaption className="cond flex items-center justify-between bg-(--faixa) px-3 py-1.5 text-[1rem] font-bold tracking-[0.08em] text-white uppercase">
        <span>A Casa hoje</span>
        <span className="text-white/70">03/12/2026</span>
      </figcaption>
      <div className="flex flex-col gap-1.5 px-3 pt-3 pb-2">
        <p className="cond text-[0.85rem] font-semibold tracking-[0.06em] text-muted-foreground uppercase">
          Contas
        </p>
        {contagem.map((c) => (
          <Linha key={c.rotulo} {...c} />
        ))}
        <p className="cond mt-2 text-[0.85rem] font-semibold tracking-[0.06em] text-muted-foreground uppercase">
          Garantias
        </p>
        <Linha rotulo="Acabam em até 30 dias" total={2} cor="var(--nota-e)" largura={70} />
      </div>
      <p className="border-t-2 border-foreground px-3 py-2 text-[0.88rem]">
        Pagas nesta semana: <strong className="font-semibold">2 Contas, {brl(13580)}</strong>
      </p>
    </figure>
  );
}

function Linha({
  rotulo,
  total,
  cor,
  largura,
  claro,
}: {
  rotulo: string;
  total: number;
  cor: string;
  largura: number;
  claro?: boolean;
}) {
  return (
    <div className="flex h-7 items-center gap-2">
      <div
        className={cn(
          "cond flex h-full items-center pl-2 text-[0.88rem] font-semibold tracking-[0.04em] uppercase",
          claro ? "text-white" : "text-black",
        )}
        style={{
          width: `${largura}%`,
          background: cor,
          clipPath:
            "polygon(0 0, calc(100% - 0.65rem) 0, 100% 50%, calc(100% - 0.65rem) 100%, 0 100%)",
        }}
      >
        {rotulo}
      </div>
      <div
        className="cond ml-auto flex h-full min-w-10 items-center justify-end bg-(--faixa) pr-2.5 pl-4 text-[1.05rem] font-bold text-white"
        style={{ clipPath: "polygon(0.65rem 0, 100% 0, 100% 100%, 0.65rem 100%, 0 50%)" }}
      >
        {total}
      </div>
    </div>
  );
}

function Celular() {
  return (
    <div className="flex flex-col gap-6 px-4 pt-5">
      <div>
        <Titulo>Pendências</Titulo>
        <p className="mt-1.5 text-muted-foreground">Quinta-feira, 3 de dezembro</p>
      </div>
      <EtiquetaDaCasa />

      <section className="flex flex-col">
        <TituloDeSecao>Contas</TituloDeSecao>
        <ul className="divide-y">
          {pendenciasDeContas.map((conta) => (
            <li key={conta.id} className="flex flex-col gap-2 py-3">
              <div className="flex items-start justify-between gap-3">
                <div className="min-w-0">
                  <p className="font-semibold">
                    {conta.descricao}{" "}
                    <span className="font-normal text-muted-foreground">· {conta.detalhe}</span>
                  </p>
                  <p className="text-[0.92rem] text-muted-foreground">
                    Vencimento {diaMes(conta.vencimento)} · {brl(conta.valor)}
                  </p>
                </div>
                <SetaDaConta conta={conta} />
              </div>
              {conta.situacao === "atrasada" && (
                <Button className="w-full">Marcar como paga</Button>
              )}
            </li>
          ))}
        </ul>
      </section>

      <section className="flex flex-col">
        <TituloDeSecao>Garantias acabando</TituloDeSecao>
        <ul className="divide-y">
          {pendenciasDeGarantias.map((bem) => (
            <li key={bem.id} className="flex items-center justify-between gap-3 py-3">
              <div className="min-w-0">
                <p className="truncate font-semibold">{bem.nome}</p>
                <p className="text-[0.92rem] text-muted-foreground">
                  {bem.comodo} · até {data(bem.cobertoAte ?? "")}
                </p>
              </div>
              <ReguaMini bem={bem} />
            </li>
          ))}
        </ul>
      </section>
    </div>
  );
}

function Desktop() {
  return (
    <div className="mx-auto grid w-full max-w-[80rem] grid-cols-[21rem_1fr] gap-10 px-8 py-8">
      <div className="flex flex-col gap-6">
        <div>
          <Titulo>Pendências</Titulo>
          <p className="mt-1.5 text-muted-foreground">Quinta-feira, 3 de dezembro de 2026</p>
        </div>
        <EtiquetaDaCasa />
        <section className="flex flex-col">
          <TituloDeSecao>Pagas nesta semana</TituloDeSecao>
          <ul className="divide-y">
            {pagas.map((conta) => (
              <li key={conta.id} className="flex items-center justify-between gap-3 py-2.5">
                <div>
                  <p className="font-semibold">{conta.descricao}</p>
                  <p className="text-[0.9rem] text-muted-foreground">
                    {brl(conta.pagamento?.valor ?? 0)}
                  </p>
                </div>
                <SetaDaConta conta={conta} />
              </li>
            ))}
          </ul>
        </section>
      </div>

      <div className="flex flex-col gap-8 pt-1">
        <section className="flex flex-col">
          <TituloDeSecao
            acao={
              <a
                href="#prototipo"
                className="pb-0.5 text-[0.9rem] font-medium underline underline-offset-4"
              >
                Todas as Contas de dezembro
              </a>
            }
          >
            Contas
          </TituloDeSecao>
          <table className="w-full text-left">
            <thead className="cond text-[0.85rem] tracking-[0.05em] text-muted-foreground uppercase">
              <tr className="border-b">
                <th className="py-2 pr-4 font-semibold">Situação</th>
                <th className="py-2 pr-4 font-semibold">Conta</th>
                <th className="py-2 pr-4 font-semibold">Vencimento</th>
                <th className="py-2 pr-4 text-right font-semibold">Valor</th>
                <th className="py-2 font-semibold" />
              </tr>
            </thead>
            <tbody>
              {pendenciasDeContas.map((conta) => (
                <tr key={conta.id} className="border-b">
                  <td className="py-3 pr-4">
                    <SetaDaConta conta={conta} />
                  </td>
                  <td className="py-3 pr-4">
                    <span className="font-semibold">{conta.descricao}</span>{" "}
                    <span className="text-muted-foreground">· {conta.detalhe}</span>
                  </td>
                  <td className="py-3 pr-4">{data(conta.vencimento)}</td>
                  <td className="py-3 pr-4 text-right font-medium whitespace-nowrap">
                    {brl(conta.valor)}
                  </td>
                  <td className="py-2 text-right">
                    <Button
                      variant={conta.situacao === "atrasada" ? "default" : "outline"}
                      className="h-8"
                    >
                      Marcar como paga
                    </Button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </section>

        <section className="flex flex-col">
          <TituloDeSecao>Garantias acabando</TituloDeSecao>
          <table className="w-full text-left">
            <thead className="cond text-[0.85rem] tracking-[0.05em] text-muted-foreground uppercase">
              <tr className="border-b">
                <th className="py-2 pr-4 font-semibold">Situação</th>
                <th className="py-2 pr-4 font-semibold">Bem</th>
                <th className="py-2 pr-4 font-semibold">Cômodo</th>
                <th className="py-2 pr-4 font-semibold">Coberto até</th>
                <th className="py-2 font-semibold" />
              </tr>
            </thead>
            <tbody>
              {pendenciasDeGarantias.map((bem) => (
                <tr key={bem.id} className="border-b">
                  <td className="py-3 pr-4">
                    <SetaDoBem bem={bem} />
                  </td>
                  <td className="py-3 pr-4 font-semibold">{bem.nome}</td>
                  <td className="py-3 pr-4">{bem.comodo}</td>
                  <td className="py-3 pr-4">{data(bem.cobertoAte ?? "")}</td>
                  <td className="py-2 text-right">
                    <Button variant="outline" className="h-8">
                      Abrir Bem
                    </Button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </section>
      </div>
    </div>
  );
}
