import {pgTable, text, timestamp, uuid} from "drizzle-orm/pg-core";
import {organization} from "@/drizzle/schema/auth-schema";
import {department} from "@/drizzle/schema/department-schema";
import {relations} from "drizzle-orm";
import {teacherClass} from "@/drizzle/schema/teacher-class-schema";
import {classSubject} from "@/drizzle/schema/class-subject-schema";
import {student} from "@/drizzle/schema/student-schema";

export const classes = pgTable("classes", {
    id: uuid().defaultRandom().primaryKey(),
    organizationId: text("organization_id")
        .notNull()
        .references(() => organization.id, {onDelete: "cascade"}),
    departmentId: uuid()
        .notNull()
        .references(() => department.id, {onDelete: "restrict"}),
    name: text().notNull(),
    createdAt: timestamp("created_at").defaultNow().notNull(),
    updatedAt: timestamp("updated_at")
        .defaultNow()
        .$onUpdate(() => new Date())
        .notNull(),
})

export const classesRelations = relations(classes, ({many}) => ({
    teachers: many(teacherClass),
    subjects: many(classSubject),
    students: many(student)
}))