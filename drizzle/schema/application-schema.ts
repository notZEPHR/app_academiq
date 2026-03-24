import {date, index, pgTable, text, timestamp, uniqueIndex, uuid} from "drizzle-orm/pg-core";
import {organization, user} from "@/drizzle/schema/auth-schema";
import {classes} from "@/drizzle/schema/class-schema";
import {student} from "@/drizzle/schema/student-schema";
import {relations} from "drizzle-orm";
import {applicationGuardian} from "@/drizzle/schema/application-guardian-schema";
import {applicationStatus, genders} from "@/drizzle/enums";
import {department} from "@/drizzle/schema/department-schema";

export const application = pgTable("application", {
        id: uuid().primaryKey().defaultRandom(),
        organizationId: text()
            .notNull()
            .references(() => organization.id, {onDelete: "cascade"}),
        applicationNumber: text("application_number").notNull(),
        name: text("name").notNull(),
        dateOfBirth: date("date_of_birth").notNull(),
        gender: genders().notNull(),
        photo: text("photo"),
        address: text("address").notNull(),
        region: text("region").notNull(),
        zipCode: text("zip_code").notNull(),
        department: uuid("department")
            .notNull()
            .references(() => department.id, {onDelete: "set null"}),
        assignedClass: uuid("assigned_class")
            .notNull()
            .references(() => classes.id, {onDelete: "restrict"}),
        status: applicationStatus().notNull().default("pending"),
        studentId: uuid("student_id")
            .references(() => student.id, {onDelete: "set null"}),
        reviewedBy: text("reviewed_by")
            .references(() => user.id, {onDelete: "set null"}),
        reviewedOn: timestamp("reviewed_on"),
        createdAt: timestamp("created_at").defaultNow().notNull(),
        updatedAt: timestamp("updated_at")
            .defaultNow()
            .$onUpdate(() => new Date())
            .notNull(),
    },
    (t) => ({
        applicationOrgIndex: index("application_org_idx").on(
            t.organizationId
        ),
        applicationNameIndex: index("application_name_idx").on(
            t.name
        ),
        applicationStatusIndex: index("application_status_idx").on(
            t.organizationId,
            t.status
        ),
        applicationCreatedAtIndex: index("application_created_at_idx").on(
            t.createdAt
        ),
        applicationNumberUniqueIndex: uniqueIndex("application_number_unique_idx").on(
            t.organizationId,
            t.applicationNumber
        )
    }))

export const applicationRelations = relations(application, ({one, many}) => ({
    organization: one(organization, {
        fields: [application.organizationId],
        references: [organization.id]
    }),
    assignedClass: one(classes, {
        fields: [application.assignedClass],
        references: [classes.id]
    }),
    reviewedBy: one(user, {
        fields: [application.reviewedBy],
        references: [user.id]
    }),
    student: one(student, {
        fields: [application.studentId],
        references: [student.id]
    }),
    guardians: many(applicationGuardian)
}))