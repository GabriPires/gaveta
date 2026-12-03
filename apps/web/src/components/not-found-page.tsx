import { Link } from "@tanstack/react-router";

export function NotFoundPage() {
  return (
    <main className="flex min-h-svh flex-col items-center justify-center gap-2 p-4 text-center">
      <h1 className="font-heading text-base font-medium">Página não encontrada</h1>
      <p className="text-muted-foreground">Este endereço não existe no Gaveta.</p>
      <Link to="/" className="text-primary underline-offset-4 hover:underline">
        Voltar ao início
      </Link>
    </main>
  );
}
