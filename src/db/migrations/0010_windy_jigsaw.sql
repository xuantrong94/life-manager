CREATE TABLE "fin_budgets" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"user_id" uuid NOT NULL,
	"month" date NOT NULL,
	"category_id" uuid,
	"limit_vnd" bigint NOT NULL,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL,
	"updated_at" timestamp with time zone DEFAULT now() NOT NULL
);
--> statement-breakpoint
ALTER TABLE "fin_budgets" ADD CONSTRAINT "fin_budgets_user_id_users_id_fk" FOREIGN KEY ("user_id") REFERENCES "public"."users"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "fin_budgets" ADD CONSTRAINT "fin_budgets_category_id_fin_categories_id_fk" FOREIGN KEY ("category_id") REFERENCES "public"."fin_categories"("id") ON DELETE restrict ON UPDATE no action;--> statement-breakpoint
CREATE INDEX "fin_budgets_user_id_month_idx" ON "fin_budgets" USING btree ("user_id","month");--> statement-breakpoint
CREATE UNIQUE INDEX "fin_budgets_user_id_month_total_unique" ON "fin_budgets" USING btree ("user_id","month") WHERE "fin_budgets"."category_id" IS NULL;--> statement-breakpoint
CREATE UNIQUE INDEX "fin_budgets_user_id_month_category_unique" ON "fin_budgets" USING btree ("user_id","month","category_id") WHERE "fin_budgets"."category_id" IS NOT NULL;