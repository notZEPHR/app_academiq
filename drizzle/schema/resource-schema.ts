import {boolean, index, integer, pgTable, text, timestamp, unique, uuid} from "drizzle-orm/pg-core";
import {organization, user} from "@/drizzle/schema/auth-schema";
import {sql} from "drizzle-orm";

export const resource = pgTable("resource", {
        id: uuid().primaryKey().defaultRandom(),
        organizationId: text("organization_id")
            .references(() => organization.id, {onDelete: "cascade"})
            .notNull(),
        userId: text("user_id").references(() => user.id, {onDelete: "set null"}),
        name: text("name").notNull(),
        type: text("type").notNull(),
        size: integer("size").notNull(),
        resourceKey: text("resource_key").notNull(),
        archived: boolean("archived").notNull().default(false),
        archivedAt: timestamp("archived_at"),
        createdAt: timestamp("created_at").defaultNow().notNull(),
        updatedAt: timestamp("updated_at")
            .defaultNow()
            .$onUpdate(() => new Date())
            .notNull()
    },
    (t) => ({
        uniqueOrgResourceKey: unique("unique_org_resource_key").on(t.organizationId, t.resourceKey),
        userOrgResourceIdx: index("user_org_resource_idx").on(t.organizationId, t.userId)
            .where(sql`${t.archived}
            = false`),
        orgResourceNameIdx: index("org_resource_name_idx").on(t.organizationId, t.name)
            .where(sql`${t.archived}
            = false`),
        orgResourceTypeIdx: index("org_resource_type_idx").on(t.organizationId, t.type)
            .where(sql`${t.archived}
            = false`),
        orgResourceUploadDateIdx: index("org_resource_upload_date_idx").on(t.organizationId, t.createdAt)
            .where(sql`${t.archived}
            = false`),
    }))