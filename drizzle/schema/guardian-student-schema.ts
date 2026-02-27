import {index, pgTable, timestamp, unique, uuid} from "drizzle-orm/pg-core";
import {guardian} from "@/drizzle/schema/guardian-schema";
import {student} from "@/drizzle/schema/student-schema";
import {relations} from "drizzle-orm";
import {relationships} from "@/drizzle/enums";

export const guardianStudent = pgTable("guardian_student", {
        id: uuid().defaultRandom().primaryKey(),
        guardianId: uuid("guardian_id")
            .notNull()
            .references(() => guardian.id, {onDelete: "cascade"}),
        studentId: uuid("student_id")
            .notNull()
            .references(() => student.id, {onDelete: "cascade"}),
        relationship: relationships("relationship").notNull(),
        createdAt: timestamp("created_at").defaultNow().notNull(),
        updatedAt: timestamp("updated_at")
            .defaultNow()
            .$onUpdate(() => new Date())
            .notNull(),
    },
    (t) => ({
        uniqueGuardianStudent: unique().on(t.guardianId, t.studentId),
        guardianStudentIdx: index("guardian_student_student_idx").on(t.studentId)
    }))


export const guardianStudentRelations = relations(guardianStudent, ({one}) => ({
    guardian: one(guardian, {
        fields: [guardianStudent.guardianId],
        references: [guardian.id],
    }),
    student: one(student, {
        fields: [guardianStudent.studentId],
        references: [student.id],
    })
}))