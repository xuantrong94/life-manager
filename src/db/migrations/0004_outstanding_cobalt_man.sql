CREATE TABLE "todo_completions" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"user_id" uuid NOT NULL,
	"todo_id" uuid NOT NULL,
	"date" date NOT NULL,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL,
	CONSTRAINT "todo_completions_todo_id_date_unique" UNIQUE("todo_id","date")
);
--> statement-breakpoint
ALTER TABLE "todos" ADD COLUMN "repeat" text;--> statement-breakpoint
ALTER TABLE "todos" ADD COLUMN "repeat_days" integer[];--> statement-breakpoint
ALTER TABLE "todos" ADD COLUMN "repeat_until" date;--> statement-breakpoint
ALTER TABLE "todo_completions" ADD CONSTRAINT "todo_completions_user_id_users_id_fk" FOREIGN KEY ("user_id") REFERENCES "public"."users"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "todo_completions" ADD CONSTRAINT "todo_completions_todo_id_todos_id_fk" FOREIGN KEY ("todo_id") REFERENCES "public"."todos"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
CREATE INDEX "todo_completions_user_id_date_idx" ON "todo_completions" USING btree ("user_id","date");