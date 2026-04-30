import {boolean, date, index, pgTable, text, timestamp, unique, uuid} from "drizzle-orm/pg-core";
import {organization} from "@/drizzle/schema/auth-schema";
import {relations, sql} from "drizzle-orm";
import {guardianStudent} from "@/drizzle/schema/guardian-student-schema";
import {classes} from "@/drizzle/schema/class-schema";
import {studentAttendance} from "@/drizzle/schema/student-attendance-schema";
import {genders, studentStatus} from "@/drizzle/enums";

export const student = pgTable("student", {
        id: uuid().defaultRandom().primaryKey(),
        organizationId: text("organization_id")
            .notNull()
            .references(() => organization.id, {onDelete: "cascade"}),
        classId: uuid("class_id")
            .notNull()
            .references(() => classes.id, {onDelete: "restrict"}),
        name: text("name").notNull(),
        dateOfBirth: date("date_of_birth").notNull(),
        gender: genders("gender").notNull(),
        image: text("image"),
        imageKey: text("image_key"),
        address: text("address").notNull(),
        city: text("city").notNull(),
        zipCode: text("zip_code").notNull(),
        admissionNumber: text("admission_number").notNull(),
        enrollmentDate: timestamp("enrollment_date").defaultNow().notNull(),
        status: studentStatus("status").notNull(),
        archived: boolean("archived").notNull().default(false),
        archivedAt: timestamp("archived_at"),
        createdAt: timestamp("created_at").defaultNow().notNull(),
        updatedAt: timestamp("updated_at")
            .defaultNow()
            .$onUpdate(() => new Date())
            .notNull(),
    },
    (t) => ({
        studentOrgIdx: index("student_org_idx").on(t.organizationId),
        studentOrgAdmissionUnique: unique("student_org_admission_unique")
            .on(
                t.organizationId,
                t.admissionNumber
            ),
        orgEnrollmentIdx: index("student_org_enrollment_idx")
            .on(t.organizationId, t.enrollmentDate)
            .where(sql`${t.archived}
            = false`),
        studentClassIdx: index("student_class_idx")
            .on(t.classId)
            .where(sql`${t.archived}
            = false`),
    }))

export const studentRelations = relations(student, ({many, one}) => ({
    guardianStudents: many(guardianStudent),
    attendance: many(studentAttendance),
    class: one(classes, {
        fields: [student.classId],
        references: [classes.id],
    })
}))