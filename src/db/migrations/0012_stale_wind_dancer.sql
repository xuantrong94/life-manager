CREATE TABLE "fin_bill_payments" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"user_id" uuid NOT NULL,
	"bill_id" uuid,
	"bill_name" text NOT NULL,
	"amount_vnd" bigint NOT NULL,
	"due_date" date NOT NULL,
	"paid_at" timestamp with time zone DEFAULT now() NOT NULL,
	"transaction_id" uuid,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL
);
--> statement-breakpoint
ALTER TABLE "fin_bill_payments" ADD CONSTRAINT "fin_bill_payments_user_id_users_id_fk" FOREIGN KEY ("user_id") REFERENCES "public"."users"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "fin_bill_payments" ADD CONSTRAINT "fin_bill_payments_bill_id_fin_bills_id_fk" FOREIGN KEY ("bill_id") REFERENCES "public"."fin_bills"("id") ON DELETE set null ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "fin_bill_payments" ADD CONSTRAINT "fin_bill_payments_transaction_id_fin_transactions_id_fk" FOREIGN KEY ("transaction_id") REFERENCES "public"."fin_transactions"("id") ON DELETE set null ON UPDATE no action;--> statement-breakpoint
CREATE INDEX "fin_bill_payments_user_id_paid_at_idx" ON "fin_bill_payments" USING btree ("user_id","paid_at");--> statement-breakpoint
CREATE UNIQUE INDEX "fin_bill_payments_bill_id_due_date_unique" ON "fin_bill_payments" USING btree ("bill_id","due_date") WHERE "fin_bill_payments"."bill_id" IS NOT NULL;--> statement-breakpoint
ALTER TABLE "fin_transactions" ADD CONSTRAINT "fin_transactions_bill_payment_id_fin_bill_payments_id_fk" FOREIGN KEY ("bill_payment_id") REFERENCES "public"."fin_bill_payments"("id") ON DELETE set null ON UPDATE no action;