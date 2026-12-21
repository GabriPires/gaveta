// PROTÓTIPO (ticket #6): campos e avisos que as variantes repetem. Sem validação nem API.
import { EyeIcon, EyeOffIcon } from "lucide-react";
import { useState } from "react";
import { Field, FieldDescription, FieldError, FieldLabel } from "@/components/ui/field";
import { Input } from "@/components/ui/input";

export function CampoEmail({ id, valor }: { id: string; valor?: string }) {
  return (
    <Field>
      <FieldLabel htmlFor={id}>E-mail</FieldLabel>
      <Input id={id} type="email" defaultValue={valor} className="h-10" />
    </Field>
  );
}

export function CampoSenha({
  id,
  rotulo,
  descricao,
  erro,
  mostrar,
  autoComplete = "new-password",
  extra,
}: {
  id: string;
  rotulo: string;
  descricao?: string;
  erro?: string;
  /** Com o botão de mostrar a senha dentro do campo. */
  mostrar?: boolean;
  autoComplete?: string;
  /** Ao lado do rótulo, à direita (o "Esqueci a senha"). */
  extra?: React.ReactNode;
}) {
  const [visivel, setVisivel] = useState(false);
  return (
    <Field data-invalid={erro ? true : undefined}>
      <div className="flex items-baseline justify-between gap-2">
        <FieldLabel htmlFor={id}>{rotulo}</FieldLabel>
        {extra}
      </div>
      <div className="relative">
        <Input
          id={id}
          type={visivel ? "text" : "password"}
          autoComplete={autoComplete}
          className={mostrar ? "h-10 pr-11" : "h-10"}
          aria-invalid={erro ? true : undefined}
        />
        {mostrar && (
          <button
            type="button"
            onClick={() => setVisivel((v) => !v)}
            aria-label={visivel ? "Esconder a senha" : "Mostrar a senha"}
            className="absolute inset-y-0 right-0 flex w-10 items-center justify-center text-muted-foreground hover:text-foreground"
          >
            {visivel ? <EyeOffIcon className="size-4" /> : <EyeIcon className="size-4" />}
          </button>
        )}
      </div>
      {descricao && !erro && <FieldDescription>{descricao}</FieldDescription>}
      {erro && <FieldError>{erro}</FieldError>}
    </Field>
  );
}

/** A caixa de aviso em papel sombreado, como a do e-mail não confirmado na entrada. */
export function Nota({ children, role }: { children: React.ReactNode; role?: "status" }) {
  return (
    <p role={role} className="rounded-[0.2rem] bg-muted px-3 py-2.5 text-meta">
      {children}
    </p>
  );
}

export const linkDeAcao =
  "cursor-pointer font-medium text-primary underline-offset-4 hover:underline";
