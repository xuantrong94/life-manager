DELETE FROM "meal_plan_items" WHERE "recipe_id" IS NOT NULL;
--> statement-breakpoint
DELETE FROM "meal_recipes";
--> statement-breakpoint
ALTER TABLE "meal_recipes" ALTER COLUMN "steps" TYPE jsonb USING '[]'::jsonb;
--> statement-breakpoint
ALTER TABLE "meal_recipes" ADD COLUMN "thumbnail_image_id" uuid;
--> statement-breakpoint
CREATE TABLE "meal_recipe_images" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"recipe_id" uuid NOT NULL,
	"data" bytea NOT NULL,
	"thumb" bytea,
	"mime" text NOT NULL,
	"width" integer NOT NULL,
	"height" integer NOT NULL,
	"bytes" integer NOT NULL,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL,
	CONSTRAINT "meal_recipe_images_mime_valid" CHECK ("meal_recipe_images"."mime" in ('image/jpeg', 'image/png', 'image/webp')),
	CONSTRAINT "meal_recipe_images_bytes_positive" CHECK ("meal_recipe_images"."bytes" > 0)
);
--> statement-breakpoint
ALTER TABLE "meal_recipe_images" ADD CONSTRAINT "meal_recipe_images_recipe_id_meal_recipes_id_fk" FOREIGN KEY ("recipe_id") REFERENCES "public"."meal_recipes"("id") ON DELETE cascade ON UPDATE no action;
--> statement-breakpoint
ALTER TABLE "meal_recipes" ADD CONSTRAINT "meal_recipes_thumbnail_image_id_meal_recipe_images_id_fk" FOREIGN KEY ("thumbnail_image_id") REFERENCES "public"."meal_recipe_images"("id") ON DELETE set null ON UPDATE no action;
--> statement-breakpoint
CREATE INDEX "meal_recipe_images_recipe_idx" ON "meal_recipe_images" USING btree ("recipe_id");
