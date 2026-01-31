import {date, index, pgEnum, pgTable, text, time, timestamp, uuid} from "drizzle-orm/pg-core";
import {organization} from "@/drizzle/schema/auth-schema";

export const announcementCategory = pgEnum("announcement_category", ["all", "roles"])

export const announcementSchema = pgTable("announcement", {
        id: uuid().defaultRandom().primaryKey(),
        organizationId: text("organization_id")
            .notNull()
            .references(() => organization.id, {onDelete: "cascade"}),
        name: text().notNull(),
        category: announcementCategory().notNull(),
        receivers: text("receivers")
            .array()
            .$type<string[]>(),
        date: date("date").notNull(),
        time: time("time").notNull(),
        priority: text("priority").notNull(),
        createdAt: timestamp("created_at").defaultNow().notNull(),
        updatedAt: timestamp("updated_at")
            .defaultNow()
            .$onUpdate(() => new Date())
            .notNull(),
    },
    (t) => ({
        eventOrgIndex: index("event_org_idx").on(
            t.organizationId
        ),
        orgDateIndex: index("event_org_date").on(
            t.organizationId,
            t.date
        ),
        orgCategoryIndex: index("org_category_idx").on(
            t.organizationId,
            t.category
        ),
        orgCategoryDateIndex: index("org_category_date_idx").on(
            t.organizationId,
            t.category,
            t.date
        ),
        receiversGinIndex: index("receivers_gin_idx").on(
            t.receivers,
        )
    }))