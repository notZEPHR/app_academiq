import {jsonb, pgTable, text, timestamp, uuid} from "drizzle-orm/pg-core";
import {organization, user} from "@/drizzle/schema/auth-schema";

export const recentActivity = pgTable("recent_activity", {
    id: uuid('id').defaultRandom().primaryKey(),
    organizationId: text('organization_id')
        .notNull()
        .references(() => organization.id, {onDelete: 'cascade'}),
    userId: text('user_id')
        .notNull()
        .references(() => user.id, {onDelete: 'cascade'}),
    type: text('type').notNull(),
    title: text('title').notNull(),
    metadata: jsonb('metadata'),
    createdAt: timestamp("created_at").defaultNow().notNull(),
    updatedAt: timestamp("updated_at")
        .defaultNow()
        .$onUpdate(() => new Date())
        .notNull(),
})