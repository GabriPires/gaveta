CREATE TABLE "bem" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"casa_id" uuid NOT NULL,
	"nome" text NOT NULL,
	"marca" text,
	"modelo" text,
	"numero_de_serie" text,
	"comodo_id" uuid,
	"valor" integer,
	"criado_por_id" text,
	"criado_por_nome" text NOT NULL,
	"criado_em" timestamp with time zone NOT NULL,
	"alterado_por_id" text,
	"alterado_por_nome" text NOT NULL,
	"alterado_em" timestamp with time zone NOT NULL
);
--> statement-breakpoint
CREATE TABLE "comodo" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"casa_id" uuid NOT NULL,
	"nome" text NOT NULL,
	"criado_por_id" text,
	"criado_por_nome" text NOT NULL,
	"criado_em" timestamp with time zone NOT NULL,
	"alterado_por_id" text,
	"alterado_por_nome" text NOT NULL,
	"alterado_em" timestamp with time zone NOT NULL
);
--> statement-breakpoint
ALTER TABLE "bem" ADD CONSTRAINT "bem_casa_id_casa_id_fk" FOREIGN KEY ("casa_id") REFERENCES "public"."casa"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "bem" ADD CONSTRAINT "bem_comodo_id_comodo_id_fk" FOREIGN KEY ("comodo_id") REFERENCES "public"."comodo"("id") ON DELETE set null ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "bem" ADD CONSTRAINT "bem_criado_por_id_user_id_fk" FOREIGN KEY ("criado_por_id") REFERENCES "public"."user"("id") ON DELETE set null ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "bem" ADD CONSTRAINT "bem_alterado_por_id_user_id_fk" FOREIGN KEY ("alterado_por_id") REFERENCES "public"."user"("id") ON DELETE set null ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "comodo" ADD CONSTRAINT "comodo_casa_id_casa_id_fk" FOREIGN KEY ("casa_id") REFERENCES "public"."casa"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "comodo" ADD CONSTRAINT "comodo_criado_por_id_user_id_fk" FOREIGN KEY ("criado_por_id") REFERENCES "public"."user"("id") ON DELETE set null ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "comodo" ADD CONSTRAINT "comodo_alterado_por_id_user_id_fk" FOREIGN KEY ("alterado_por_id") REFERENCES "public"."user"("id") ON DELETE set null ON UPDATE no action;--> statement-breakpoint
CREATE INDEX "bem_casa_id_idx" ON "bem" USING btree ("casa_id");--> statement-breakpoint
CREATE INDEX "bem_comodo_id_idx" ON "bem" USING btree ("comodo_id");--> statement-breakpoint
CREATE UNIQUE INDEX "comodo_nome_por_casa_idx" ON "comodo" USING btree ("casa_id",lower("nome"));