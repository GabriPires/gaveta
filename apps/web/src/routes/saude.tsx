import type { RespostaSaude } from "@gaveta/shared";
import { queryOptions, useQuery } from "@tanstack/react-query";
import { createFileRoute } from "@tanstack/react-router";
import { getSaude } from "@/api/saude";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";

const saudeQueryOptions = queryOptions({
  queryKey: ["saude"],
  queryFn: getSaude,
  // A tela mostra o estado de agora: com a API fora do ar, diz isso na hora.
  retry: false,
});

export const Route = createFileRoute("/saude")({
  // Começa a buscar junto com o código da tela, sem esperar a resposta:
  // enquanto ela não chega, a tela mostra "Verificando…".
  loader: ({ context }) => {
    context.queryClient.prefetchQuery(saudeQueryOptions);
  },
  component: SaudePage,
});

type Status = "up" | "down" | "unknown";

const statusBadge = {
  up: { text: "no ar", variant: "secondary" },
  down: { text: "fora do ar", variant: "destructive" },
  unknown: { text: "sem informação", variant: "outline" },
} as const satisfies Record<Status, { text: string; variant: string }>;

/** Sem resposta da API, não há como saber do banco. */
function bancoStatus(resposta: RespostaSaude | undefined): Status {
  if (!resposta) return "unknown";
  return resposta.banco === "ok" ? "up" : "down";
}

function StatusBadge({ name, status }: { name: string; status: Status }) {
  const { text, variant } = statusBadge[status];
  return <Badge variant={variant}>{`${name} ${text}`}</Badge>;
}

function SaudePage() {
  const saudeQuery = useQuery(saudeQueryOptions);

  return (
    <main className="flex min-h-svh items-center justify-center p-4">
      <Card className="w-full max-w-sm">
        <CardHeader>
          <CardTitle>Gaveta</CardTitle>
          <CardDescription>Estado da API e do banco de dados.</CardDescription>
        </CardHeader>
        <CardContent>
          {saudeQuery.isPending ? (
            <p className="text-muted-foreground">Verificando…</p>
          ) : (
            <ul className="flex flex-col gap-2">
              <li>
                <StatusBadge name="API" status={saudeQuery.isError ? "down" : "up"} />
              </li>
              <li>
                <StatusBadge name="Banco de dados" status={bancoStatus(saudeQuery.data)} />
              </li>
            </ul>
          )}
        </CardContent>
      </Card>
    </main>
  );
}
