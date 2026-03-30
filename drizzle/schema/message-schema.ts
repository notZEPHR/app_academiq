import {index, integer, pgTable, text, timestamp, uuid} from "drizzle-orm/pg-core";
import {organization, user} from "@/drizzle/schema/auth-schema";
import {messageCategories, messageStatus} from "@/drizzle/enums";

export const message = pgTable("message", {
        id: uuid().primaryKey().defaultRandom(),
        organizationId: text("organization_id")
            .references(() => organization.id, {onDelete: "cascade"})
            .notNull(),
        requestId: integer("request_id"),
        userId: text("sender_id")
            .references(() => user.id, {onDelete: "set null"}),
        title: text("title").notNull(),
        category: messageCategories("category").notNull(),
        body: text("body").notNull(),
        status: messageStatus("status")
            .default("pending")
            .notNull(),
        providerErrorResponse: text("provider_error_response"),
        createdAt: timestamp("created_at").defaultNow().notNull(),
        updatedAt: timestamp("updated_at")
            .defaultNow()
            .$onUpdate(() => new Date())
            .notNull(),
    },
    (t) => ({
        orgMsgTitleIdx: index("org_msg_title_idx").on(
            t.organizationId,
            t.title
        ),
        orgMsgLookupIdx: index("org_msg_lookup_idx").on(
            t.organizationId,
            t.createdAt
        ),
        msgUserIdx: index("msg_user_idx").on(
            t.userId
        ),
        msgCategoryIdx: index("msg_category_idx").on(
            t.category
        ),
        msgStatusIdx: index("msg_status_idx").on(
            t.status
        ),
    }))