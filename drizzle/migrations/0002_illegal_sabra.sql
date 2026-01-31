ALTER TABLE "upcoming_event" RENAME TO "announcement";--> statement-breakpoint
ALTER TABLE "announcement" DROP CONSTRAINT "upcoming_event_organization_id_organization_id_fk";
--> statement-breakpoint
ALTER TABLE "announcement" ADD CONSTRAINT "announcement_organization_id_organization_id_fk" FOREIGN KEY ("organization_id") REFERENCES "public"."organization"("id") ON DELETE cascade ON UPDATE no action;