import {boolean, index, pgTable, primaryKey, text, timestamp, uuid} from "drizzle-orm/pg-core";
import {announcement} from "@/drizzle/schema/announcement-schema";
import {user} from "@/drizzle/schema/auth-schema";
import {sql} from "drizzle-orm";


export const userAnnouncement = pgTable("user_announcement", {
        announcementId: uuid("announcement_id")
            .notNull()
            .references(() => announcement.id, {onDelete: "cascade"}),
        userId: text("user_id")
            .notNull()
            .references(() => user.id, {onDelete: "cascade"}),
        isRead: boolean("is_read")
            .default(false)
            .notNull(),
        createdAt: timestamp("created_at").defaultNow().notNull(),
        updatedAt: timestamp("updated_at")
            .defaultNow()
            .$onUpdate(() => new Date())
            .notNull(),
    },
    (t) => ({
        pk: primaryKey({columns: [t.userId, t.announcementId]}),
        userUnreadIdx: index("user_unread_idx")
            .on(
                t.userId,
                t.createdAt
            )
            .where(sql`${t.isRead}
            = false`),
        announcementIdIdx: index("announcement_idx").on(t.announcementId)
    }))