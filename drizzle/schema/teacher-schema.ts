import {boolean, date, index, pgTable, text, timestamp, unique, uuid} from "drizzle-orm/pg-core";
import {organization, user} from "@/drizzle/schema/auth-schema";
import {department} from "@/drizzle/schema/department-schema";
import {relations, sql} from "drizzle-orm";
import {teacherSubject} from "@/drizzle/schema/teacher-subject-schema";
import {teacherClass} from "@/drizzle/schema/teacher-class-schema";
import {teacherStatus} from "@/drizzle/enums";

export const teacher = pgTable("teacher", {
        id: uuid().defaultRandom().primaryKey(),
        userId: text("user_id")
            .references(() => user.id, {onDelete: "cascade"}),
        organizationId: text("organization_id")
            .notNull()
            .references(() => organization.id, {onDelete: "cascade"}),
        departmentId: uuid("department_id")
            .notNull()
            .references(() => department.id, {onDelete: "restrict"}),
        isDeptHead: boolean("is_dept_head").notNull(),
        nida: text("nida").notNull(),
        address: text("address").notNull(),
        zipCode: text("zip_code"),
        region: text("region"),
        dateOfBirth: date("date_of_birth").notNull(),
        resumeKey: text("resume_key"),
        hiredOn: date("hired_on").notNull(),
        status: teacherStatus("status").notNull(),
        archived: boolean("archived").notNull().default(false),
        archivedAt: timestamp("archived_at"),
        createdAt: timestamp("created_at").defaultNow().notNull(),
        updatedAt: timestamp("updated_at")
            .defaultNow()
            .$onUpdate(() => new Date())
            .notNull(),
    },
    (t) => ({
        teacherOrgIdx: index("teacher_org_idx")
            .on(t.organizationId)
            .where(sql`${t.archived}
            = false`),
        teacherOrgNidaUnique: unique("teacher_org_nida_unique")
            .on(t.organizationId, t.nida)
    }))

export const teacherRelations = relations(teacher, ({many}) => ({
    classes: many(teacherClass),
    subjects: many(teacherSubject),
}))