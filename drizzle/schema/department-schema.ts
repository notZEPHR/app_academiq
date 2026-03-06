import {index, pgTable, text, timestamp, uuid} from "drizzle-orm/pg-core";
import {organization} from "@/drizzle/schema/auth-schema";

export const department = pgTable("department", {
        id: uuid().defaultRandom().primaryKey(),
        organizationId: text("organization_id")
            .notNull()
            .references(() => organization.id, {onDelete: "cascade"}),
        name: text().notNull(),
        createdAt: timestamp("created_at").defaultNow().notNull(),
        updatedAt: timestamp("updated_at")
            .defaultNow()
            .$onUpdate(() => new Date())
            .notNull(),
    },
    (t) => ({
        departmentOrg: index("department_org_idx").on(t.organizationId)
    }))