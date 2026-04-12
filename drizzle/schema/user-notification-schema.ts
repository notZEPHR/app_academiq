import {boolean, index, pgTable, primaryKey, text, timestamp, uuid} from "drizzle-orm/pg-core";
import {notification} from "@/drizzle/schema/notification-schema";
import {user} from "@/drizzle/schema/auth-schema";
import {sql} from "drizzle-orm";

export const userNotification = pgTable("user_notification", {
        notificationId: uuid("notification_id")
            .references(() => notification.id, {onDelete: "cascade"})
            .notNull(),
        userId: text("user_id")
            .references(() => user.id, {onDelete: "cascade"})
            .notNull(),
        isRead: boolean("is_read")
            .default(false)
            .notNull(),
        readAt: timestamp("read_at"),
        dismissedAt: timestamp("dismissed_at"),
        createdAt: timestamp("created_at").defaultNow().notNull(),
        updatedAt: timestamp("updated_at")
            .defaultNow()
            .$onUpdate(() => new Date())
            .notNull(),
    },
    (t) => ({
        pk: primaryKey({columns: [t.notificationId, t.userId]}),
        userNotificationUserCreatedIdx: index("user_notification_user_created_idx").on(
            t.userId,
            t.createdAt
        ),
        userNotificationUnreadIdx: index("user_notification_unread_idx")
            .on(
                t.userId,
                t.createdAt
            )
            .where(sql`${t.isRead}
            = false`),
        userNotificationUnreadCountIdx: index("user_notification_unread_count_idx").on(t.userId).where(sql`${t.isRead}
        = false`)
    }))