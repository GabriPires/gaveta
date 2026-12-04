import type { Sessao } from "@gaveta/shared";
import { useNavigate } from "@tanstack/react-router";
import { Button } from "@/components/ui/button";
import { useSair } from "@/modules/acesso/hooks/use-sair";

/** O início depois da entrada. Por enquanto, a saudação e a saída: as Casas chegam no ticket #7. */
export function InicioPage({ sessao }: { sessao: Sessao }) {
  const sair = useSair();
  const navigate = useNavigate();
  return (
    <main className="flex min-h-svh flex-col items-start gap-4 p-4 lg:p-10">
      <div className="flex flex-col gap-1">
        <h1 className="text-display max-lg:text-[1.75rem]">Olá, {sessao.usuario.nome}</h1>
        <p className="text-muted-foreground">{sessao.usuario.email}</p>
      </div>
      <Button
        variant="outline"
        disabled={sair.isPending}
        onClick={() => sair.mutate(undefined, { onSuccess: () => navigate({ to: "/entrar" }) })}
      >
        Sair
      </Button>
    </main>
  );
}
