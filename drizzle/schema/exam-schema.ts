import {index, pgTable, text, timestamp, uniqueIndex, uuid} from "drizzle-orm/pg-core";
import {organization} from "@/drizzle/schema/auth-schema";
import {relations} from "drizzle-orm";
import {classExam} from "@/drizzle/schema/class-exam-schema";
import {department} from "@/drizzle/schema/department-schema";

export const exam = pgTable("exam", {
        id: uuid().defaultRandom().primaryKey(),
        organizationId: text("organization_id")
            .notNull()
            .references(() => organization.id, {onDelete: "cascade"}),
        departmentId: uuid("department_id")
            .notNull()
            .references(() => department.id, {onDelete: "cascade"}),
        name: text().notNull(),
        description: text("description"),
        status: text(),
        createdAt: timestamp("created_at").defaultNow().notNull(),
        updatedAt: timestamp("updated_at")
            .defaultNow()
            .$onUpdate(() => new Date())
            .notNull(),
    },
    (t) => ({
        examOrgIdx: index("exam_org_idx").on(t.organizationId),
        examOrgDeptIdx: index("exam_org_dept_idx").on(
            t.organizationId,
            t.departmentId
        ),
        examOrgName: uniqueIndex("exam_org_name_unique").on(
            t.organizationId,
            t.name
        ),
    }))

export const examRelations = relations(exam, ({one, many}) => ({
    organization: one(organization, {
        fields: [exam.organizationId],
        references: [organization.id]
    }),
    classExam: many(classExam)
}))