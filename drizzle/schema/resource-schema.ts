import {index, integer, pgTable, text, timestamp, unique, uuid} from "drizzle-orm/pg-core";
import {organization, user} from "@/drizzle/schema/auth-schema";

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
        createdAt: timestamp("created_at").defaultNow().notNull(),
        updatedAt: timestamp("updated_at")
            .defaultNow()
            .$onUpdate(() => new Date())
            .notNull()
    },
    (t) => ({
        uniqueOrgResourceKey: unique("unique_org_resource_key").on(
            t.organizationId,
            t.resourceKey
        ),
        userOrgResourceIdx: index("user_org_resource_idx").on(
            t.organizationId,
            t.userId
        ),
        orgResourceNameIdx: index("org_resource_name_idx").on(
            t.organizationId,
            t.name
        ),
        orgResourceTypeIdx: index("org_resource_type_idx").on(
            t.organizationId,
            t.type
        ),
        orgResourceUploadDateIdx: index("org_resource_upload_date_idx").on(
            t.organizationId,
            t.createdAt
        ),
    }))