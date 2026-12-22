CREATE TYPE "public"."forma_de_pagamento" AS ENUM('a-vista', 'cartao', 'carne-ou-boleto', 'financiamento');--> statement-breakpoint
CREATE TABLE "compra" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"casa_id" uuid NOT NULL,
	"loja" text NOT NULL,
	"data" date NOT NULL,
	"valor_total" integer NOT NULL,
	"forma_de_pagamento" "forma_de_pagamento" NOT NULL,
	"parcelas" integer NOT NULL,
	"criado_por_id" text,
	"criado_por_nome" text NOT NULL,
	"criado_em" timestamp with time zone NOT NULL,
	"alterado_por_id" text,
	"alterado_por_nome" text NOT NULL,
	"alterado_em" timestamp with time zone NOT NULL
);
--> statement-breakpoint
ALTER TABLE "bem" ADD COLUMN "compra_id" uuid;--> statement-breakpoint
ALTER TABLE "compra" ADD CONSTRAINT "compra_casa_id_casa_id_fk" FOREIGN KEY ("casa_id") REFERENCES "public"."casa"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "compra" ADD CONSTRAINT "compra_criado_por_id_user_id_fk" FOREIGN KEY ("criado_por_id") REFERENCES "public"."user"("id") ON DELETE set null ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "compra" ADD CONSTRAINT "compra_alterado_por_id_user_id_fk" FOREIGN KEY ("alterado_por_id") REFERENCES "public"."user"("id") ON DELETE set null ON UPDATE no action;--> statement-breakpoint
CREATE INDEX "compra_casa_id_idx" ON "compra" USING btree ("casa_id");--> statement-breakpoint
ALTER TABLE "bem" ADD CONSTRAINT "bem_compra_id_compra_id_fk" FOREIGN KEY ("compra_id") REFERENCES "public"."compra"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
CREATE INDEX "bem_compra_id_idx" ON "bem" USING btree ("compra_id");