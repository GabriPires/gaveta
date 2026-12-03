// PROTÓTIPO (ticket #4), direção A: o carimbo datado, o movimento-assinatura da direção.
import { cn } from "cn";
import type { CSSProperties } from "react";
import type { Bem, Conta } from "../dados";
import { datador, datadorCurto, dias } from "../formato";

type Tinta = "violeta" | "vermelha" | "ocre" | "cinza";
type Tamanho = "pequeno" | "normal" | "grande";

/** Um número estável por registro, para cada carimbo cair num ponto e num ângulo seus. */
function marcaDe(texto: string) {
  let h = 2166136261;
  for (const c of texto) h = Math.imul(h ^ (c.codePointAt(0) ?? 0), 16777619);
  return h >>> 0;
}

export function Carimbo({
  tinta,
  linhas,
  marca,
  tamanho = "normal",
  className,
}: {
  tinta: Tinta;
  linhas: string[];
  /** O id do registro; sem ele, o próprio texto. */
  marca?: string;
  tamanho?: Tamanho;
  className?: string;
}) {
  const h = marcaDe(marca ?? linhas.join(" "));
  const estilo = {
    "--carimbo-x": `${h % 220}px`,
    "--carimbo-y": `${(h >>> 8) % 220}px`,
    "--carimbo-giro": `${((h >>> 16) % 31) / 10 - 1.5}deg`,
  } as CSSProperties;
  return (
    <span
      className={cn("carimbo", className)}
      data-tinta={tinta}
      data-tamanho={tamanho}
      style={estilo}
    >
      {linhas.map((linha, i) => (
        <span key={linha} className={i === 0 ? "text-[1em]" : "text-[0.84em] font-[660]"}>
          {linha}
        </span>
      ))}
    </span>
  );
}

/** O carimbo de uma Conta; Contas em dia não levam carimbo, só a data. */
export function CarimboConta({ conta, tamanho = "pequeno" }: { conta: Conta; tamanho?: Tamanho }) {
  const props = { tamanho, marca: conta.id };
  switch (conta.situacao) {
    case "atrasada":
      return <Carimbo tinta="vermelha" {...props} linhas={["Atrasada", dias(conta.dias)]} />;
    case "vence-hoje":
      return <Carimbo tinta="ocre" {...props} linhas={["Vence hoje"]} />;
    case "a-vencer":
      return <Carimbo tinta="ocre" {...props} linhas={[`Em ${dias(conta.dias)}`]} />;
    case "paga":
      return conta.pagamento ? (
        <Carimbo
          tinta="violeta"
          {...props}
          linhas={["Pago", `${datadorCurto(conta.pagamento.data)} · ${conta.pagamento.por}`]}
        />
      ) : null;
    default:
      return null;
  }
}

/** O carimbo da situação da garantia de um Bem. */
export function CarimboGarantia({
  bem,
  tamanho = "pequeno",
  className,
}: {
  bem: Bem;
  tamanho?: Tamanho;
  className?: string;
}) {
  const props = { tamanho, className, marca: bem.id };
  switch (bem.situacao) {
    case "coberto":
      return (
        <Carimbo
          tinta="violeta"
          {...props}
          linhas={["Coberto até", datador(bem.cobertoAte ?? "")]}
        />
      );
    case "acabando":
      return <Carimbo tinta="ocre" {...props} linhas={["Acaba em", dias(bem.dias ?? 0)]} />;
    case "vencida":
      return (
        <Carimbo tinta="vermelha" {...props} linhas={["Vencida", datador(bem.cobertoAte ?? "")]} />
      );
    default:
      return <Carimbo tinta="cinza" {...props} linhas={["Sem garantia"]} />;
  }
}

const meses = ["jan", "fev", "mar", "abr", "mai", "jun", "jul", "ago", "set", "out", "nov", "dez"];

/**
 * A data de um prazo como o maior texto da linha: o dia em numerais condensados, com o mês
 * (e o ano, quando o prazo pode estar longe) embaixo.
 */
export function Dia({
  iso,
  comAno,
  className,
}: {
  iso: string;
  comAno?: boolean;
  className?: string;
}) {
  const [a, m, d] = iso.split("-");
  return (
    <time
      dateTime={iso}
      className={cn(
        "flex shrink-0 flex-col items-center leading-none font-stretch-condensed",
        comAno ? "w-14" : "w-10",
        className,
      )}
    >
      <span className="text-[1.45rem] font-[760]">{d}</span>
      <span className="mt-0.5 text-[0.72rem] font-[650] tracking-[0.06em] text-muted-foreground uppercase">
        {meses[Number(m) - 1]}
        {comAno && ` ${a}`}
      </span>
    </time>
  );
}
