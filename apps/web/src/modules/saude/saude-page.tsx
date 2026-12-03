import type { RespostaSaude } from "@gaveta/shared";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { useSaude } from "@/modules/saude/hooks/use-saude";

type Status = "up" | "down" | "unknown";

const statusText: Record<Status, string> = {
  up: "no ar",
  down: "fora do ar",
  unknown: "sem informação",
};

const statusVariant = {
  up: "secondary",
  down: "destructive",
  unknown: "outline",
} as const satisfies Record<Status, string>;

/** Sem resposta da API, não há como saber do banco. */
function bancoStatus(saude: RespostaSaude | undefined): Status {
  if (!saude) return "unknown";
  return saude.banco === "ok" ? "up" : "down";
}

function StatusBadge({ name, status }: { name: string; status: Status }) {
  return <Badge variant={statusVariant[status]}>{`${name} ${statusText[status]}`}</Badge>;
}

export function SaudePage() {
  const saude = useSaude();

  return (
    <main className="flex min-h-svh items-center justify-center p-4">
      <Card className="w-full max-w-sm">
        <CardHeader>
          <CardTitle>Gaveta</CardTitle>
          <CardDescription>Estado da API e do banco de dados.</CardDescription>
        </CardHeader>
        <CardContent>
          {saude.isPending ? (
            <p className="text-muted-foreground">Verificando…</p>
          ) : (
            <ul className="flex flex-col gap-2">
              <li>
                <StatusBadge name="API" status={saude.isError ? "down" : "up"} />
              </li>
              <li>
                <StatusBadge name="Banco de dados" status={bancoStatus(saude.data)} />
              </li>
            </ul>
          )}
        </CardContent>
      </Card>
    </main>
  );
}
