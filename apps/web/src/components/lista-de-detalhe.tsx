/**
 * A lista de detalhe (DESIGN.md): fios entre as linhas, com o rótulo em tinta
 * apagada numa grade de 6.5rem.
 */
export function ListaDeDetalhe({ linhas }: { linhas: [string, React.ReactNode][] }) {
  return (
    <dl className="flex flex-col divide-y border-y text-[0.95rem]">
      {linhas.map(([termo, valor]) => (
        <div key={termo} className="grid grid-cols-[6.5rem_1fr] items-baseline gap-3 py-2.5">
          <dt className="text-muted-foreground">{termo}</dt>
          <dd className="min-w-0 break-words">{valor}</dd>
        </div>
      ))}
    </dl>
  );
}
