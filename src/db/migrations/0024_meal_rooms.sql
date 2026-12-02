CREATE TABLE "meal_room_members" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"room_id" uuid NOT NULL,
	"user_id" uuid NOT NULL,
	"joined_at" timestamp with time zone DEFAULT now() NOT NULL,
	CONSTRAINT "meal_room_members_user_id_unique" UNIQUE("user_id")
);
--> statement-breakpoint
CREATE TABLE "meal_rooms" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"owner_id" uuid NOT NULL,
	"name" text NOT NULL,
	"invite_code" text,
	"invite_expires_at" timestamp with time zone,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL,
	"updated_at" timestamp with time zone DEFAULT now() NOT NULL,
	CONSTRAINT "meal_rooms_invite_code_unique" UNIQUE("invite_code"),
	CONSTRAINT "meal_rooms_name_length" CHECK (char_length("meal_rooms"."name") between 1 and 60)
);
--> statement-breakpoint
DROP INDEX "meal_plans_user_week_uq";--> statement-breakpoint
ALTER TABLE "meal_plans" ADD COLUMN "room_id" uuid;--> statement-breakpoint
ALTER TABLE "meal_shopping_items" ADD COLUMN "claimed_by" uuid;--> statement-breakpoint
ALTER TABLE "meal_shopping_items" ADD COLUMN "claimed_at" timestamp with time zone;--> statement-breakpoint
ALTER TABLE "meal_shopping_lists" ADD COLUMN "room_id" uuid;--> statement-breakpoint
ALTER TABLE "meal_room_members" ADD CONSTRAINT "meal_room_members_room_id_meal_rooms_id_fk" FOREIGN KEY ("room_id") REFERENCES "public"."meal_rooms"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "meal_room_members" ADD CONSTRAINT "meal_room_members_user_id_users_id_fk" FOREIGN KEY ("user_id") REFERENCES "public"."users"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "meal_rooms" ADD CONSTRAINT "meal_rooms_owner_id_users_id_fk" FOREIGN KEY ("owner_id") REFERENCES "public"."users"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
CREATE INDEX "meal_room_members_room_idx" ON "meal_room_members" USING btree ("room_id");--> statement-breakpoint
CREATE INDEX "meal_rooms_owner_idx" ON "meal_rooms" USING btree ("owner_id");--> statement-breakpoint
ALTER TABLE "meal_plans" ADD CONSTRAINT "meal_plans_room_id_meal_rooms_id_fk" FOREIGN KEY ("room_id") REFERENCES "public"."meal_rooms"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "meal_shopping_items" ADD CONSTRAINT "meal_shopping_items_claimed_by_users_id_fk" FOREIGN KEY ("claimed_by") REFERENCES "public"."users"("id") ON DELETE set null ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "meal_shopping_lists" ADD CONSTRAINT "meal_shopping_lists_room_id_meal_rooms_id_fk" FOREIGN KEY ("room_id") REFERENCES "public"."meal_rooms"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
CREATE UNIQUE INDEX "meal_plans_room_week_uq" ON "meal_plans" USING btree ("room_id","week_start") WHERE "meal_plans"."room_id" is not null;--> statement-breakpoint
CREATE INDEX "meal_shopping_lists_room_created_idx" ON "meal_shopping_lists" USING btree ("room_id","created_at");--> statement-breakpoint
CREATE UNIQUE INDEX "meal_plans_user_week_uq" ON "meal_plans" USING btree ("user_id","week_start") WHERE "meal_plans"."room_id" is null;