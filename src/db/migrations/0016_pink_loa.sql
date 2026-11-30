CREATE TABLE "habit_items" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"user_id" uuid NOT NULL,
	"habit_id" uuid NOT NULL,
	"title" text NOT NULL,
	"status" text DEFAULT 'todo' NOT NULL,
	"due_date" date,
	"deleted_at" timestamp with time zone,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL,
	"updated_at" timestamp with time zone DEFAULT now() NOT NULL,
	CONSTRAINT "habit_items_status_valid" CHECK ("habit_items"."status" in ('todo', 'doing', 'done')),
	CONSTRAINT "habit_items_title_length" CHECK (char_length("habit_items"."title") between 1 and 120)
);
--> statement-breakpoint
ALTER TABLE "habit_items" ADD CONSTRAINT "habit_items_user_id_users_id_fk" FOREIGN KEY ("user_id") REFERENCES "public"."users"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "habit_items" ADD CONSTRAINT "habit_items_habit_id_habits_id_fk" FOREIGN KEY ("habit_id") REFERENCES "public"."habits"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
CREATE INDEX "habit_items_user_habit_status_idx" ON "habit_items" USING btree ("user_id","habit_id","status");--> statement-breakpoint
CREATE INDEX "habit_items_user_due_idx" ON "habit_items" USING btree ("user_id","due_date");