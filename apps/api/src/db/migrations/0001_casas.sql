CREATE TYPE "public"."papel" AS ENUM('administrador', 'membro');--> statement-breakpoint
CREATE TABLE "casa" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"nome" text NOT NULL,
	"fuso" text NOT NULL,
	"criada_em" timestamp with time zone NOT NULL
);
--> statement-breakpoint
CREATE TABLE "membro" (
	"casa_id" uuid NOT NULL,
	"usuario_id" text NOT NULL,
	"papel" "papel" NOT NULL,
	CONSTRAINT "membro_casa_id_usuario_id_pk" PRIMARY KEY("casa_id","usuario_id")
);
--> statement-breakpoint
CREATE TABLE "ultima_casa" (
	"usuario_id" text PRIMARY KEY NOT NULL,
	"casa_id" uuid NOT NULL
);
--> statement-breakpoint
ALTER TABLE "membro" ADD CONSTRAINT "membro_casa_id_casa_id_fk" FOREIGN KEY ("casa_id") REFERENCES "public"."casa"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "membro" ADD CONSTRAINT "membro_usuario_id_user_id_fk" FOREIGN KEY ("usuario_id") REFERENCES "public"."user"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "ultima_casa" ADD CONSTRAINT "ultima_casa_casa_id_usuario_id_membro_casa_id_usuario_id_fk" FOREIGN KEY ("casa_id","usuario_id") REFERENCES "public"."membro"("casa_id","usuario_id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
CREATE INDEX "membro_usuario_id_idx" ON "membro" USING btree ("usuario_id");