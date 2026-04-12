import {index, pgTable, text, timestamp, uuid} from "drizzle-orm/pg-core";
import {organization} from "@/drizzle/schema/auth-schema";
import {notificationType} from "@/drizzle/enums";

export const notification = pgTable("notification", {
        id: uuid().defaultRandom().primaryKey(),
        organizationId: text("organization_id")
            .references(() => organization.id, {onDelete: "cascade"})
            .notNull(),
        type: notificationType("type").notNull(),
        title: text("title").notNull(),
        description: text("description").notNull(),
        href: text("href"),
        createdAt: timestamp("created_at").defaultNow().notNull(),
        updatedAt: timestamp("updated_at")
            .notNull()
            .$onUpdate(() => new Date())
            .defaultNow()
    },
    (t) => ({
        orgNotificationTypeIdx: index("org_notification_type_idx").on(
            t.organizationId,
            t.type
        ),
        organizationNotificationCreatedIdx: index("organization_notification_created_idx").on(
            t.organizationId,
            t.createdAt
        )
    }))