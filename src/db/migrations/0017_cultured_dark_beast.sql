CREATE TABLE "meal_recipes" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"user_id" uuid,
	"name" text NOT NULL,
	"search_name" text NOT NULL,
	"servings" integer NOT NULL,
	"dish_type" text NOT NULL,
	"ingredients" jsonb NOT NULL,
	"steps" text NOT NULL,
	"total_minutes" integer,
	"active_minutes" integer,
	"effort" text NOT NULL,
	"keeps" text NOT NULL,
	"tags" text[] DEFAULT '{}'::text[] NOT NULL,
	"source_url" text,
	"source_key" text,
	"copied_from_id" uuid,
	"deleted_at" timestamp with time zone,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL,
	"updated_at" timestamp with time zone DEFAULT now() NOT NULL,
	CONSTRAINT "meal_recipes_name_length" CHECK (char_length("meal_recipes"."name") between 1 and 80),
	CONSTRAINT "meal_recipes_servings_range" CHECK ("meal_recipes"."servings" between 1 and 100),
	CONSTRAINT "meal_recipes_dish_type_valid" CHECK ("meal_recipes"."dish_type" in ('starch', 'savory', 'soup', 'vegetable', 'one_bowl', 'snack')),
	CONSTRAINT "meal_recipes_effort_valid" CHECK ("meal_recipes"."effort" in ('quick', 'medium', 'elaborate')),
	CONSTRAINT "meal_recipes_keeps_valid" CHECK ("meal_recipes"."keeps" in ('keeps', 'eat_fresh'))
);
--> statement-breakpoint
ALTER TABLE "meal_recipes" ADD CONSTRAINT "meal_recipes_user_id_users_id_fk" FOREIGN KEY ("user_id") REFERENCES "public"."users"("id") ON DELETE set null ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "meal_recipes" ADD CONSTRAINT "meal_recipes_copied_from_id_meal_recipes_id_fk" FOREIGN KEY ("copied_from_id") REFERENCES "public"."meal_recipes"("id") ON DELETE set null ON UPDATE no action;--> statement-breakpoint
CREATE INDEX "meal_recipes_user_idx" ON "meal_recipes" USING btree ("user_id");--> statement-breakpoint
CREATE INDEX "meal_recipes_created_idx" ON "meal_recipes" USING btree ("created_at");--> statement-breakpoint
CREATE UNIQUE INDEX "meal_recipes_source_key_uq" ON "meal_recipes" USING btree ("source_key") WHERE "meal_recipes"."deleted_at" is null;