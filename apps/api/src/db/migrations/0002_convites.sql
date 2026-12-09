CREATE TABLE "convite" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"casa_id" uuid NOT NULL,
	"email" text NOT NULL,
	"convidado_por_id" text NOT NULL,
	"token_hash" text NOT NULL,
	"enviado_em" timestamp with time zone NOT NULL,
	"expira_em" timestamp with time zone NOT NULL,
	"aceito_em" timestamp with time zone,
	"cancelado_em" timestamp with time zone,
	CONSTRAINT "convite_token_hash_unique" UNIQUE("token_hash")
);
--> statement-breakpoint
ALTER TABLE "convite" ADD CONSTRAINT "convite_casa_id_casa_id_fk" FOREIGN KEY ("casa_id") REFERENCES "public"."casa"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "convite" ADD CONSTRAINT "convite_convidado_por_id_user_id_fk" FOREIGN KEY ("convidado_por_id") REFERENCES "public"."user"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
CREATE UNIQUE INDEX "convite_aberto_por_email_idx" ON "convite" USING btree ("casa_id","email") WHERE "convite"."aceito_em" is null and "convite"."cancelado_em" is null;--> statement-breakpoint
CREATE INDEX "convite_email_idx" ON "convite" USING btree ("email");