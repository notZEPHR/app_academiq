import {boolean, date, index, pgTable, text, time, timestamp, uuid} from "drizzle-orm/pg-core";
import {organization} from "@/drizzle/schema/auth-schema";
import {announcementAudience, announcementPriority} from "@/drizzle/enums";
import {sql} from "drizzle-orm";

export const announcement = pgTable("announcement", {
        id: uuid().defaultRandom().primaryKey(),
        organizationId: text("organization_id")
            .notNull()
            .references(() => organization.id, {onDelete: "cascade"}),
        name: text().notNull(),
        audienceType: announcementAudience("audience_type").notNull(),
        roles: text("roles")
            .array()
            .$type<string[]>(),
        date: date("date").notNull(),
        time: time("time").notNull(),
        archived: boolean("archived").notNull().default(false),
        archivedAt: timestamp("archived_at"),
        priority: announcementPriority("priority").notNull(),
        createdAt: timestamp("created_at").defaultNow().notNull(),
        updatedAt: timestamp("updated_at")
            .defaultNow()
            .$onUpdate(() => new Date())
            .notNull(),
    },
    (t) => ({
        eventOrgIndex: index("event_org_idx")
            .on(t.organizationId)
            .where(sql`${t.archived}
            = false`),
        orgDateIndex: index("event_org_date")
            .on(t.organizationId, t.date)
            .where(sql`${t.archived}
            = false`),
        orgAudienceIndex: index("org_audience_idx")
            .on(t.organizationId, t.audienceType)
            .where(sql`${t.archived}
            = false`),
        orgAudienceDateIndex: index("org_audience_date_idx")
            .on(t.organizationId, t.audienceType, t.date)
            .where(sql`${t.archived}
            = false`),
        rolesGinIndex: index("roles_gin_idx").using(
            "gin",
            sql`${t.roles}`,
        )
    }))