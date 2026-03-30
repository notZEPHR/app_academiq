import {boolean, index, integer, pgTable, primaryKey, text, timestamp, uuid} from "drizzle-orm/pg-core";
import {message} from "@/drizzle/schema/message-schema";
import {user} from "@/drizzle/schema/auth-schema";
import {sql} from "drizzle-orm";
import {userNotificationStatus} from "@/drizzle/enums";

export const userMessage = pgTable("user_message", {
        messageId: uuid("message_id")
            .references(() => message.id, {onDelete: "cascade"})
            .notNull(),
        userId: text("user_id")
            .references(() => user.id, {onDelete: "cascade"})
            .notNull(),
        phone: text("phone"),
        notificationStatus: userNotificationStatus("notification_status").notNull(),
        isRead: boolean("is_read")
            .default(false)
            .notNull(),
        retryCount: integer("retry_count").default(0).notNull(),
        lastRetryAt: timestamp("last_retry_at"),
        providerErrorResponse: text("provider_error_response"),
        createdAt: timestamp("created_at").defaultNow().notNull(),
        updatedAt: timestamp("updated_at")
            .defaultNow()
            .$onUpdate(() => new Date())
            .notNull(),
    },
    (t) => ({
        pk: primaryKey({columns: [t.userId, t.messageId]}),
        userMsgUnreadIdx: index("user_msg_unread_idx")
            .on(
                t.userId,
                t.createdAt
            )
            .where(sql`${t.isRead}
            = false`),
        userMsgIdx: index("user_msg_idx").on(t.messageId),
        userMsgUserNotificationIdx: index("user_msg_user_notification_idx").on(
            t.userId,
            t.notificationStatus
        ),
        userMsgNotificationIdx: index("user_msg_notification_idx").on(
            t.messageId,
            t.notificationStatus
        )
    }))