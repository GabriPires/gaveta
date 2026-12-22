import { createLink } from "@tanstack/react-router";
import type { VariantProps } from "class-variance-authority";
import { cn } from "cn";
import { buttonVariants } from "@/components/ui/button";

function AncoraBotao({
  className,
  variant,
  size,
  children,
  ...props
}: React.ComponentProps<"a"> & VariantProps<typeof buttonVariants>) {
  return (
    // O data-slot dá ao link o alvo de toque dos botões (index.css).
    <a data-slot="button" className={cn(buttonVariants({ variant, size, className }))} {...props}>
      {children}
    </a>
  );
}

/**
 * Um link com a aparência de um botão: leva a outra tela, e continua sendo um
 * link para o navegador e o leitor de tela. Aceita a `variant` e o `size` do
 * `Button`.
 */
export const LinkBotao = createLink(AncoraBotao);
