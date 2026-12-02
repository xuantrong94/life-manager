CREATE TABLE "meal_shopping_items" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"user_id" uuid NOT NULL,
	"list_id" uuid NOT NULL,
	"name" text NOT NULL,
	"name_key" text NOT NULL,
	"qty" numeric,
	"unit" text DEFAULT '' NOT NULL,
	"group" text DEFAULT 'other' NOT NULL,
	"source" text DEFAULT 'auto' NOT NULL,
	"bought" boolean DEFAULT false NOT NULL,
	"bought_qty" numeric,
	"position" smallint DEFAULT 0 NOT NULL,
	CONSTRAINT "meal_shopping_items_group_valid" CHECK ("meal_shopping_items"."group" in ('vegetable', 'meat', 'seafood', 'egg_dairy', 'staple', 'other')),
	CONSTRAINT "meal_shopping_items_source_valid" CHECK ("meal_shopping_items"."source" in ('auto', 'manual'))
);
--> statement-breakpoint
CREATE TABLE "meal_shopping_lists" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"user_id" uuid NOT NULL,
	"name" text NOT NULL,
	"date_from" date NOT NULL,
	"date_to" date NOT NULL,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL,
	"updated_at" timestamp with time zone DEFAULT now() NOT NULL,
	CONSTRAINT "meal_shopping_lists_name_length" CHECK (char_length("meal_shopping_lists"."name") between 1 and 80),
	CONSTRAINT "meal_shopping_lists_date_range" CHECK ("meal_shopping_lists"."date_to" >= "meal_shopping_lists"."date_from" and ("meal_shopping_lists"."date_to" - "meal_shopping_lists"."date_from") < 14)
);
--> statement-breakpoint
ALTER TABLE "meal_shopping_items" ADD CONSTRAINT "meal_shopping_items_user_id_users_id_fk" FOREIGN KEY ("user_id") REFERENCES "public"."users"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "meal_shopping_items" ADD CONSTRAINT "meal_shopping_items_list_id_meal_shopping_lists_id_fk" FOREIGN KEY ("list_id") REFERENCES "public"."meal_shopping_lists"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "meal_shopping_lists" ADD CONSTRAINT "meal_shopping_lists_user_id_users_id_fk" FOREIGN KEY ("user_id") REFERENCES "public"."users"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
CREATE INDEX "meal_shopping_items_list_idx" ON "meal_shopping_items" USING btree ("list_id","position");--> statement-breakpoint
CREATE INDEX "meal_shopping_items_user_idx" ON "meal_shopping_items" USING btree ("user_id");--> statement-breakpoint
CREATE INDEX "meal_shopping_lists_user_created_idx" ON "meal_shopping_lists" USING btree ("user_id","created_at");