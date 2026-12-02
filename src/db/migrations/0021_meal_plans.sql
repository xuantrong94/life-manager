CREATE TABLE "meal_plan_items" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"user_id" uuid NOT NULL,
	"plan_id" uuid NOT NULL,
	"date" date NOT NULL,
	"slot" text NOT NULL,
	"recipe_id" uuid NOT NULL,
	"servings" smallint NOT NULL,
	"cook_group" text,
	"position" smallint DEFAULT 0 NOT NULL,
	CONSTRAINT "meal_plan_items_slot_valid" CHECK ("meal_plan_items"."slot" in ('lunch', 'dinner', 'snack')),
	CONSTRAINT "meal_plan_items_servings_range" CHECK ("meal_plan_items"."servings" between 1 and 100)
);
--> statement-breakpoint
CREATE TABLE "meal_plans" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"user_id" uuid NOT NULL,
	"week_start" date NOT NULL,
	"mode" text NOT NULL,
	"weekend_complex" boolean DEFAULT true NOT NULL,
	"people" smallint DEFAULT 2 NOT NULL,
	"busy_days" smallint[] DEFAULT '{1,2,3,4,5}'::smallint[] NOT NULL,
	"status" text DEFAULT 'draft' NOT NULL,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL,
	"updated_at" timestamp with time zone DEFAULT now() NOT NULL,
	CONSTRAINT "meal_plans_mode_valid" CHECK ("meal_plans"."mode" in ('simple_dinner', 'simple_morning', 'complex')),
	CONSTRAINT "meal_plans_status_valid" CHECK ("meal_plans"."status" in ('draft', 'approved')),
	CONSTRAINT "meal_plans_people_range" CHECK ("meal_plans"."people" between 1 and 20),
	CONSTRAINT "meal_plans_week_start_monday" CHECK (extract(isodow from "meal_plans"."week_start") = 1)
);
--> statement-breakpoint
ALTER TABLE "meal_plan_items" ADD CONSTRAINT "meal_plan_items_user_id_users_id_fk" FOREIGN KEY ("user_id") REFERENCES "public"."users"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "meal_plan_items" ADD CONSTRAINT "meal_plan_items_plan_id_meal_plans_id_fk" FOREIGN KEY ("plan_id") REFERENCES "public"."meal_plans"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "meal_plan_items" ADD CONSTRAINT "meal_plan_items_recipe_id_meal_recipes_id_fk" FOREIGN KEY ("recipe_id") REFERENCES "public"."meal_recipes"("id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "meal_plans" ADD CONSTRAINT "meal_plans_user_id_users_id_fk" FOREIGN KEY ("user_id") REFERENCES "public"."users"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
CREATE INDEX "meal_plan_items_plan_date_slot_idx" ON "meal_plan_items" USING btree ("plan_id","date","slot");--> statement-breakpoint
CREATE INDEX "meal_plan_items_user_idx" ON "meal_plan_items" USING btree ("user_id");--> statement-breakpoint
CREATE UNIQUE INDEX "meal_plans_user_week_uq" ON "meal_plans" USING btree ("user_id","week_start");