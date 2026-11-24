ALTER TABLE "events" ADD COLUMN "repeat" text;--> statement-breakpoint
ALTER TABLE "events" ADD COLUMN "repeat_days" integer[];--> statement-breakpoint
ALTER TABLE "events" ADD COLUMN "repeat_until" date;