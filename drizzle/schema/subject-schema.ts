import {boolean, pgTable, text, timestamp, uniqueIndex, uuid} from "drizzle-orm/pg-core";
import {department} from "@/drizzle/schema/department-schema";
import {organization} from "@/drizzle/schema/auth-schema";
import {sql} from "drizzle-orm";

export const subject = pgTable("subject", {
        id: uuid().defaultRandom().primaryKey(),
        organizationId: text("organization_id")
            .notNull()
            .references(() => organization.id, {onDelete: "cascade"}),
        departmentId: uuid("department_id")
            .notNull()
            .references(() => department.id, {onDelete: "restrict"}),
        name: text().notNull(),
        archived: boolean("archived").notNull().default(false),
        archivedAt: timestamp("archived_at"),
        createdAt: timestamp("created_at").defaultNow().notNull(),
        updatedAt: timestamp("updated_at")
            .defaultNow()
            .$onUpdate(() => new Date())
            .notNull(),
    },
    (t) => ({
        subjectOrgName: uniqueIndex("subject_ort_name_idx")
            .on(t.organizationId, t.name)
            .where(sql`${t.archived}
            = false`)
    }))