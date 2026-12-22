ALTER TABLE "convite" DROP CONSTRAINT "convite_convidado_por_id_user_id_fk";
--> statement-breakpoint
ALTER TABLE "convite" ALTER COLUMN "convidado_por_id" DROP NOT NULL;--> statement-breakpoint
ALTER TABLE "convite" ADD COLUMN "convidado_por_nome" text;--> statement-breakpoint
UPDATE "convite" SET "convidado_por_nome" = "user"."name" FROM "user" WHERE "user"."id" = "convite"."convidado_por_id";--> statement-breakpoint
ALTER TABLE "convite" ALTER COLUMN "convidado_por_nome" SET NOT NULL;--> statement-breakpoint
ALTER TABLE "convite" ADD CONSTRAINT "convite_convidado_por_id_user_id_fk" FOREIGN KEY ("convidado_por_id") REFERENCES "public"."user"("id") ON DELETE set null ON UPDATE no action;
