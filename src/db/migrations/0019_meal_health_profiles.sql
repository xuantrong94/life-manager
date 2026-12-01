CREATE TABLE "meal_health_profiles" (
	"user_id" uuid PRIMARY KEY NOT NULL,
	"birth_year" integer,
	"sex" text,
	"height_cm" numeric,
	"weight_kg" numeric,
	"activity_level" text,
	"target_kcal" integer NOT NULL,
	"target_source" text NOT NULL,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL,
	"updated_at" timestamp with time zone DEFAULT now() NOT NULL,
	CONSTRAINT "meal_health_profiles_source_valid" CHECK ("meal_health_profiles"."target_source" in ('manual', 'computed')),
	CONSTRAINT "meal_health_profiles_sex_valid" CHECK ("meal_health_profiles"."sex" is null or "meal_health_profiles"."sex" in ('female', 'male')),
	CONSTRAINT "meal_health_profiles_activity_valid" CHECK ("meal_health_profiles"."activity_level" is null or "meal_health_profiles"."activity_level" in ('sedentary', 'light', 'moderate', 'very', 'extra')),
	CONSTRAINT "meal_health_profiles_height_range" CHECK ("meal_health_profiles"."height_cm" is null or ("meal_health_profiles"."height_cm" >= 100 and "meal_health_profiles"."height_cm" <= 250)),
	CONSTRAINT "meal_health_profiles_weight_range" CHECK ("meal_health_profiles"."weight_kg" is null or ("meal_health_profiles"."weight_kg" >= 30 and "meal_health_profiles"."weight_kg" <= 300)),
	CONSTRAINT "meal_health_profiles_target_positive" CHECK ("meal_health_profiles"."target_kcal" > 0),
	CONSTRAINT "meal_health_profiles_source_fields" CHECK (("meal_health_profiles"."target_source" = 'computed' and "meal_health_profiles"."birth_year" is not null and "meal_health_profiles"."sex" is not null and "meal_health_profiles"."height_cm" is not null and "meal_health_profiles"."weight_kg" is not null and "meal_health_profiles"."activity_level" is not null) or ("meal_health_profiles"."target_source" = 'manual' and "meal_health_profiles"."birth_year" is null and "meal_health_profiles"."sex" is null and "meal_health_profiles"."height_cm" is null and "meal_health_profiles"."weight_kg" is null and "meal_health_profiles"."activity_level" is null and "meal_health_profiles"."target_kcal" between 800 and 6000))
);
--> statement-breakpoint
ALTER TABLE "meal_health_profiles" ADD CONSTRAINT "meal_health_profiles_user_id_users_id_fk" FOREIGN KEY ("user_id") REFERENCES "public"."users"("id") ON DELETE cascade ON UPDATE no action;