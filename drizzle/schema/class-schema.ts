import {boolean, index, pgTable, text, timestamp, uniqueIndex, uuid} from "drizzle-orm/pg-core";
import {organization} from "@/drizzle/schema/auth-schema";
import {department} from "@/drizzle/schema/department-schema";
import {relations, sql} from "drizzle-orm";
import {teacherClass} from "@/drizzle/schema/teacher-class-schema";
import {classSubject} from "@/drizzle/schema/class-subject-schema";
import {student} from "@/drizzle/schema/student-schema";

export const classes = pgTable("classes", {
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
        classOrgIdx: index("class_org_idx")
            .on(t.organizationId)
            .where(sql`${t.archived}
            = false`),
        classOrgName: uniqueIndex("class_org_name_unique")
            .on(t.organizationId, t.name)
            .where(sql`${t.archived}
            = false`),
    }))

export const classesRelations = relations(classes, ({many}) => ({
    teachers: many(teacherClass),
    subjects: many(classSubject),
    students: many(student)
}))