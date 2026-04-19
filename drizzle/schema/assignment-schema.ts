import {boolean, index, pgTable, text, timestamp, uuid} from "drizzle-orm/pg-core";
import {organization, user} from "@/drizzle/schema/auth-schema";
import {relations, sql} from "drizzle-orm";
import {classAssignment} from "@/drizzle/schema/class-assignment-schema";

export const assignment = pgTable("assignment", {
        id: uuid().defaultRandom().primaryKey(),
        organizationId: text("organization_id")
            .notNull()
            .references(() => organization.id, {onDelete: "cascade"}),
        name: text("name").notNull(),
        description: text("description"),
        status: text(),
        deadlineDate: timestamp().notNull(),
        archived: boolean("archived").notNull().default(false),
        archivedAt: timestamp("archived_at"),
        createdBy: text()
            .notNull()
            .references(() => user.id, {onDelete: "restrict"}),
        createdAt: timestamp("created_at").defaultNow().notNull(),
        updatedAt: timestamp("updated_at")
            .defaultNow()
            .$onUpdate(() => new Date())
            .notNull(),
    },
    (t) => ({
        orgNameIdx: index("org_name_idx")
            .on(t.organizationId, t.name)
            .where(sql`${t.archived}
            = false`),
        orgDeadlineDateIdx: index("org_deadline_date_idx")
            .on(t.organizationId, t.deadlineDate)
            .where(sql`${t.archived}
            = false`),
        orgCreatedAtIdx: index("org_created-at_idx")
            .on(t.organizationId, t.createdAt)
            .where(sql`${t.archived}
            = false`)
    }))

export const assignmentRelations = relations(assignment, ({one, many}) => ({
    organization: one(organization, {
        fields: [assignment.organizationId],
        references: [organization.id]
    }),
    classAssignment: many(classAssignment)
}))