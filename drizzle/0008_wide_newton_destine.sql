DROP TABLE IF EXISTS "favorite_item" CASCADE;--> statement-breakpoint
DROP TABLE IF EXISTS "favorite" CASCADE;--> statement-breakpoint
DROP TABLE IF EXISTS "weigh_in" CASCADE;--> statement-breakpoint
DROP TABLE IF EXISTS "suggestion" CASCADE;--> statement-breakpoint
CREATE TABLE "ai_credential" (
	"user_id" text PRIMARY KEY NOT NULL,
	"ciphertext" text NOT NULL,
	"iv" text NOT NULL,
	"tag" text NOT NULL,
	"key_last4" text NOT NULL,
	"preferred_model" text DEFAULT 'gemini-2.5-flash' NOT NULL,
	"updated_at" timestamp DEFAULT now() NOT NULL
);
--> statement-breakpoint
CREATE TABLE "favorite" (
	"id" text PRIMARY KEY NOT NULL,
	"user_id" text NOT NULL,
	"name" text NOT NULL,
	"default_slot" text DEFAULT 'makan_siang' NOT NULL,
	"total_kcal" integer NOT NULL,
	"items" jsonb NOT NULL,
	"created_at" timestamp DEFAULT now() NOT NULL
);
--> statement-breakpoint
CREATE TABLE "scan_cache" (
	"image_hash" text PRIMARY KEY NOT NULL,
	"model" text NOT NULL,
	"result" jsonb NOT NULL,
	"expires_at" timestamp NOT NULL,
	"created_at" timestamp DEFAULT now() NOT NULL
);
--> statement-breakpoint
CREATE TABLE "scan_log" (
	"id" text PRIMARY KEY NOT NULL,
	"user_id" text NOT NULL,
	"local_date" text NOT NULL,
	"created_at" timestamp DEFAULT now() NOT NULL
);
--> statement-breakpoint
CREATE TABLE "weigh_in" (
	"id" text PRIMARY KEY NOT NULL,
	"user_id" text NOT NULL,
	"client_id" text NOT NULL,
	"local_date" text NOT NULL,
	"weight_kg" numeric(5, 1) NOT NULL,
	"recorded_at" timestamp DEFAULT now() NOT NULL
);
--> statement-breakpoint
ALTER TABLE "meal" ADD COLUMN "local_date" text;--> statement-breakpoint
ALTER TABLE "meal" ADD COLUMN "thumbnail" text;--> statement-breakpoint
ALTER TABLE "meal" ADD COLUMN "ai_raw" jsonb;--> statement-breakpoint
ALTER TABLE "meal_item" ADD COLUMN "portion_text" text DEFAULT '1 porsi' NOT NULL;--> statement-breakpoint
ALTER TABLE "meal_item" ADD COLUMN "grams" numeric(7, 1) DEFAULT '100' NOT NULL;--> statement-breakpoint
ALTER TABLE "meal_item" ADD COLUMN "confidence" text DEFAULT 'high' NOT NULL;--> statement-breakpoint
ALTER TABLE "profile" ADD COLUMN "slot_split" jsonb DEFAULT '{"sarapan":25,"camilan_pagi":10,"makan_siang":30,"camilan_sore":10,"makan_malam":25}'::jsonb NOT NULL;--> statement-breakpoint
ALTER TABLE "target" ADD COLUMN "reason" text;--> statement-breakpoint
ALTER TABLE "target" ADD COLUMN "created_at" timestamp DEFAULT now() NOT NULL;--> statement-breakpoint
ALTER TABLE "user" ADD COLUMN "invite_verified" boolean DEFAULT false NOT NULL;--> statement-breakpoint
ALTER TABLE "ai_credential" ADD CONSTRAINT "ai_credential_user_id_user_id_fk" FOREIGN KEY ("user_id") REFERENCES "public"."user"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "favorite" ADD CONSTRAINT "favorite_user_id_user_id_fk" FOREIGN KEY ("user_id") REFERENCES "public"."user"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "scan_log" ADD CONSTRAINT "scan_log_user_id_user_id_fk" FOREIGN KEY ("user_id") REFERENCES "public"."user"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "weigh_in" ADD CONSTRAINT "weigh_in_user_id_user_id_fk" FOREIGN KEY ("user_id") REFERENCES "public"."user"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
CREATE INDEX "favorite_user_idx" ON "favorite" USING btree ("user_id");--> statement-breakpoint
CREATE INDEX "scan_log_user_date_idx" ON "scan_log" USING btree ("user_id","local_date");--> statement-breakpoint
CREATE UNIQUE INDEX "weigh_in_user_date_idx" ON "weigh_in" USING btree ("user_id","local_date");--> statement-breakpoint
CREATE UNIQUE INDEX "weigh_in_user_client_idx" ON "weigh_in" USING btree ("user_id","client_id");--> statement-breakpoint
CREATE INDEX "meal_user_date_idx" ON "meal" USING btree ("user_id","local_date");--> statement-breakpoint
CREATE UNIQUE INDEX "meal_user_client_idx" ON "meal" USING btree ("user_id","client_id");--> statement-breakpoint
CREATE INDEX "meal_item_meal_idx" ON "meal_item" USING btree ("meal_id");--> statement-breakpoint
CREATE INDEX "target_user_date_idx" ON "target" USING btree ("user_id","effective_date");--> statement-breakpoint
UPDATE "user" SET "invite_verified" = true WHERE EXISTS (SELECT 1 FROM "profile" WHERE "profile"."user_id" = "user"."id");