// PROTÓTIPO (ticket #9): peças pequenas que as três variantes usam. O desenho de cada tela fica
// na variante.
import { cn } from "cn";
import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Field, FieldDescription, FieldLabel } from "@/components/ui/field";
import { Input } from "@/components/ui/input";
import {
  NativeSelect,
  NativeSelectOptGroup,
  NativeSelectOption,
} from "@/components/ui/native-select";
import type { CasaFicticia } from "@/modules/casas/prototipo-casa/estado";

const fusosDoBrasil: [string, string][] = [
  ["America/Sao_Paulo", "São Paulo, Brasília"],
  ["America/Manaus", "Manaus"],
  ["America/Cuiaba", "Cuiabá"],
  ["America/Rio_Branco", "Rio Branco"],
  ["America/Noronha", "Fernando de Noronha"],
];
const outrosFusos: [string, string][] = [
  ["America/Argentina/Buenos_Aires", "America/Argentina/Buenos_Aires"],
  ["America/New_York", "America/New_York"],
  ["Europe/Lisbon", "Europe/Lisbon"],
];

export function nomeDoFuso(fuso: string) {
  return [...fusosDoBrasil, ...outrosFusos].find(([id]) => id === fuso)?.[1] ?? fuso;
}

export function horaNoFuso(fuso: string) {
  return new Intl.DateTimeFormat("pt-BR", { timeStyle: "short", timeZone: fuso }).format(
    new Date(),
  );
}

export function Inicial({ nome, className }: { nome: string; className?: string }) {
  return (
    <span
      aria-hidden
      className={cn(
        "flex size-8 shrink-0 items-center justify-center rounded-full bg-secondary text-[0.8rem] font-bold",
        className,
      )}
    >
      {nome.charAt(0)}
    </span>
  );
}

export function Aviso({ texto }: { texto: string | null }) {
  if (!texto) return null;
  return (
    <p role="status" className="rounded-[0.2rem] bg-muted px-3 py-2.5 text-meta">
      {texto}
    </p>
  );
}

/** O nome e o fuso da Casa. */
export function FormularioDaCasa({ estado }: { estado: CasaFicticia }) {
  const [fuso, setFuso] = useState(estado.casa.fuso);
  return (
    <form
      className="flex flex-col gap-5"
      onSubmit={(event) => {
        event.preventDefault();
        const nome = String(new FormData(event.currentTarget).get("nome") ?? "").trim();
        if (nome) estado.salvar({ nome, fuso });
      }}
    >
      <Field>
        <FieldLabel htmlFor="casa-nome">Nome</FieldLabel>
        <Input id="casa-nome" name="nome" defaultValue={estado.casa.nome} className="h-10" />
      </Field>
      <Field>
        <FieldLabel htmlFor="casa-fuso">Fuso horário</FieldLabel>
        <NativeSelect
          id="casa-fuso"
          value={fuso}
          onChange={(event) => setFuso(event.target.value)}
          className="w-full [&_select]:h-10"
        >
          <NativeSelectOptGroup label="Brasil">
            {fusosDoBrasil.map(([id, nome]) => (
              <NativeSelectOption key={id} value={id}>
                {nome}
              </NativeSelectOption>
            ))}
          </NativeSelectOptGroup>
          <NativeSelectOptGroup label="Outros lugares">
            {outrosFusos.map(([id, nome]) => (
              <NativeSelectOption key={id} value={id}>
                {nome}
              </NativeSelectOption>
            ))}
          </NativeSelectOptGroup>
        </NativeSelect>
        <FieldDescription>
          Agora são {horaNoFuso(fuso)} lá. O fuso define o “hoje” dos prazos da Casa.
        </FieldDescription>
      </Field>
      <Button type="submit" size="lg" className="h-10 self-start max-lg:h-11 max-lg:w-full">
        Salvar
      </Button>
    </form>
  );
}

/** Excluir a Casa digitando o nome dela. */
export function ExclusaoDaCasa({
  estado,
  onCancelar,
}: {
  estado: CasaFicticia;
  onCancelar?: () => void;
}) {
  const [digitado, setDigitado] = useState("");
  return (
    <form
      className="flex flex-col gap-4"
      onSubmit={(event) => {
        event.preventDefault();
        estado.avisar("Aqui a Casa seria excluída.");
      }}
    >
      <p className="text-[0.95rem]">
        Os Bens, os Cômodos e os Convites são apagados para todos os {estado.membros.length}{" "}
        Membros. Não tem volta.
      </p>
      <Field>
        <FieldLabel htmlFor="casa-confirmacao">
          <span>
            Digite <strong className="font-[680]">{estado.casa.nome}</strong> para confirmar
          </span>
        </FieldLabel>
        <Input
          id="casa-confirmacao"
          autoComplete="off"
          value={digitado}
          onChange={(event) => setDigitado(event.target.value)}
          className="h-10"
        />
      </Field>
      <div className="flex gap-2">
        <Button
          type="submit"
          variant="destructive"
          className="h-10 max-lg:h-11"
          disabled={digitado.trim() !== estado.casa.nome}
        >
          Excluir a Casa
        </Button>
        {onCancelar && (
          <Button variant="ghost" className="h-10 max-lg:h-11" onClick={onCancelar}>
            Cancelar
          </Button>
        )}
      </div>
    </form>
  );
}

export function CampoDaSenha() {
  return (
    <Field>
      <FieldLabel htmlFor="acesso-senha">A sua senha</FieldLabel>
      <Input
        id="acesso-senha"
        type="password"
        autoComplete="current-password"
        className="h-10"
        placeholder=""
      />
    </Field>
  );
}
