CREATE TYPE "public"."announcement_category" AS ENUM('all', 'roles');--> statement-breakpoint
CREATE TABLE "upcoming_event" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"organization_id" text NOT NULL,
	"name" text NOT NULL,
	"category" "announcement_category" NOT NULL,
	"receivers" text[],
	"date" date NOT NULL,
	"time" time NOT NULL,
	"priority" text NOT NULL,
	"created_at" timestamp DEFAULT now() NOT NULL,
	"updated_at" timestamp DEFAULT now() NOT NULL
);
--> statement-breakpoint
CREATE TABLE "recent_activity" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"organization_id" text NOT NULL,
	"user_id" text NOT NULL,
	"type" text NOT NULL,
	"title" text NOT NULL,
	"metadata" jsonb,
	"created_at" timestamp DEFAULT now() NOT NULL,
	"updated_at" timestamp DEFAULT now() NOT NULL
);
--> statement-breakpoint
ALTER TABLE "upcoming_event" ADD CONSTRAINT "upcoming_event_organization_id_organization_id_fk" FOREIGN KEY ("organization_id") REFERENCES "public"."organization"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "recent_activity" ADD CONSTRAINT "recent_activity_organization_id_organization_id_fk" FOREIGN KEY ("organization_id") REFERENCES "public"."organization"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "recent_activity" ADD CONSTRAINT "recent_activity_user_id_user_id_fk" FOREIGN KEY ("user_id") REFERENCES "public"."user"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
CREATE INDEX "event_org_idx" ON "upcoming_event" USING btree ("organization_id");--> statement-breakpoint
CREATE INDEX "event_org_date" ON "upcoming_event" USING btree ("organization_id","date");--> statement-breakpoint
CREATE INDEX "org_category_idx" ON "upcoming_event" USING btree ("organization_id","category");--> statement-breakpoint
CREATE INDEX "org_category_date_idx" ON "upcoming_event" USING btree ("organization_id","category","date");--> statement-breakpoint
CREATE INDEX "receivers_gin_idx" ON "upcoming_event" USING btree ("receivers");