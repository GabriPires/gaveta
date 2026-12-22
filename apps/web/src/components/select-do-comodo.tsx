import type { Comodo } from "@gaveta/shared";
import { NativeSelect, NativeSelectOption } from "@/components/ui/native-select";

/** Em que Cômodo o Bem fica. O valor vazio é "Sem Cômodo". */
export function SelectDoComodo({
  comodos,
  ...props
}: { comodos: Comodo[] } & Omit<React.ComponentProps<typeof NativeSelect>, "children">) {
  return (
    <NativeSelect className="w-full [&_select]:h-10" {...props}>
      <NativeSelectOption value="">Sem Cômodo</NativeSelectOption>
      {comodos.map((comodo) => (
        <NativeSelectOption key={comodo.id} value={comodo.id}>
          {comodo.nome}
        </NativeSelectOption>
      ))}
    </NativeSelect>
  );
}
