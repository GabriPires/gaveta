// PROTÓTIPO (ticket #4), direção B: a régua da etiqueta de eficiência, o movimento-assinatura.
import { cn } from "cn";
import type { ReactNode } from "react";
import type { Bem, Conta } from "../dados";
import { data, diaMes, dias } from "../formato";

const ponta = "polygon(0 0, calc(100% - 0.65rem) 0, 100% 50%, calc(100% - 0.65rem) 100%, 0 100%)";
const pontaEsquerda = "polygon(0.65rem 0, 100% 0, 100% 100%, 0.65rem 100%, 0 50%)";

export const faixasDeGarantia = [
  { rotulo: "Mais de 1 ano", cor: "var(--nota-a)", claro: true },
  { rotulo: "6 a 12 meses", cor: "var(--nota-b)", claro: false },
  { rotulo: "1 a 6 meses", cor: "var(--nota-c)", claro: false },
  { rotulo: "Até 30 dias", cor: "var(--nota-e)", claro: false },
  { rotulo: "Vencida", cor: "var(--nota-f)", claro: true },
];

export function faixaDoBem(bem: Bem) {
  if (bem.situacao === "sem-garantia" || bem.dias === undefined) return -1;
  if (bem.dias < 0) return 4;
  if (bem.dias <= 30) return 3;
  if (bem.dias <= 180) return 2;
  if (bem.dias <= 365) return 1;
  return 0;
}

/** A etiqueta inteira: faixas graduadas e a seta preta apontando a faixa atual. */
export function ReguaDeGarantia({ bem, rodape }: { bem: Bem; rodape?: ReactNode }) {
  const atual = faixaDoBem(bem);
  return (
    <figure className="border-2 border-foreground bg-card">
      <figcaption className="cond flex items-center justify-between bg-(--faixa) px-3 py-1.5 text-[1rem] font-bold tracking-[0.08em] text-white uppercase">
        <span>Garantia</span>
        <span className="text-white/70">
          {bem.situacao === "coberto" ? "Coberto" : bem.situacao}
        </span>
      </figcaption>
      <div className="flex flex-col gap-1.5 px-3 py-3">
        {faixasDeGarantia.map((f, i) => (
          <div key={f.rotulo} className="flex h-7 items-center gap-2">
            <div
              className={cn(
                "cond flex h-full items-center pl-2 text-[0.85rem] font-semibold tracking-[0.04em] uppercase",
                f.claro ? "text-white" : "text-black",
              )}
              style={{ width: `${46 + i * 9}%`, background: f.cor, clipPath: ponta }}
            >
              {f.rotulo}
            </div>
            {i === atual && (
              <div
                className="cond ml-auto flex h-full items-center bg-(--faixa) pr-2.5 pl-4 text-[0.95rem] font-bold tracking-[0.04em] whitespace-nowrap text-white uppercase"
                style={{ clipPath: pontaEsquerda }}
              >
                Até {data(bem.cobertoAte ?? "")}
              </div>
            )}
          </div>
        ))}
      </div>
      {rodape && <div className="border-t-2 border-foreground">{rodape}</div>}
    </figure>
  );
}

/** A régua em miniatura, para as linhas das listas. */
export function ReguaMini({ bem }: { bem: Bem }) {
  const atual = faixaDoBem(bem);
  return (
    <span
      role="img"
      aria-label={atual < 0 ? "Sem garantia" : faixasDeGarantia[atual]?.rotulo}
      className="flex items-end gap-[2px]"
    >
      {faixasDeGarantia.map((f, i) => (
        <span
          key={f.rotulo}
          className={cn(
            "w-2.5",
            i === atual ? "h-4 outline-2 outline-foreground" : "h-2.5 opacity-25",
          )}
          style={{ background: atual < 0 ? "var(--nota-cinza)" : f.cor }}
        />
      ))}
    </span>
  );
}

const notaDaConta = {
  "em-dia": { cor: "var(--nota-b)", claro: false },
  "a-vencer": { cor: "var(--nota-d)", claro: false },
  "vence-hoje": { cor: "var(--nota-e)", claro: false },
  atrasada: { cor: "var(--nota-f)", claro: true },
  paga: { cor: "var(--faixa)", claro: true },
} as const;

export function corDaConta(conta: Conta) {
  return notaDaConta[conta.situacao].cor;
}

/** A seta colorida de uma situação, apontando para o registro. */
export function Seta({
  cor,
  claro,
  children,
  className,
}: {
  cor: string;
  claro?: boolean;
  children: ReactNode;
  className?: string;
}) {
  return (
    <span
      className={cn(
        "cond inline-flex h-6 items-center pr-2 pl-3.5 text-[0.82rem] font-bold tracking-[0.04em] whitespace-nowrap uppercase",
        claro ? "text-white" : "text-black",
        className,
      )}
      style={{
        background: cor,
        clipPath: "polygon(0.5rem 0, 100% 0, 100% 100%, 0.5rem 100%, 0 50%)",
      }}
    >
      {children}
    </span>
  );
}

export function SetaDaConta({ conta, className }: { conta: Conta; className?: string }) {
  const { cor, claro } = notaDaConta[conta.situacao];
  const texto = {
    atrasada: `Atrasada ${dias(conta.dias)}`,
    "vence-hoje": "Vence hoje",
    "a-vencer": `Em ${dias(conta.dias)}`,
    "em-dia": `Em ${dias(conta.dias)}`,
    paga: `Paga ${diaMes(conta.pagamento?.data ?? "")} · ${conta.pagamento?.por ?? ""}`,
  }[conta.situacao];
  return (
    <Seta cor={cor} claro={claro} className={className}>
      {texto}
    </Seta>
  );
}

export function SetaDoBem({ bem }: { bem: Bem }) {
  const atual = faixaDoBem(bem);
  if (atual < 0) return <Seta cor="var(--nota-cinza)">Sem garantia</Seta>;
  const faixa = faixasDeGarantia[atual] ?? { cor: "var(--nota-a)", claro: true };
  const texto =
    bem.situacao === "acabando"
      ? `Acaba em ${dias(bem.dias ?? 0)}`
      : bem.situacao === "vencida"
        ? "Vencida"
        : `Até ${data(bem.cobertoAte ?? "")}`;
  return (
    <Seta cor={faixa.cor} claro={faixa.claro}>
      {texto}
    </Seta>
  );
}
