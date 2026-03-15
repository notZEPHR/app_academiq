import {index, integer, pgTable, text, timestamp, uuid} from "drizzle-orm/pg-core";
import {organization} from "@/drizzle/schema/auth-schema";
import {student} from "@/drizzle/schema/student-schema";
import {grades} from "@/drizzle/schema/grade-schema";
import {subject} from "@/drizzle/schema/subject-schema";

export const studentGrade = pgTable("student_grade", {
        id: uuid().defaultRandom().primaryKey(),
        organizationId: text("organization_id")
            .notNull()
            .references(() => organization.id, {onDelete: "cascade"}),
        studentId: uuid("student_id")
            .notNull()
            .references(() => student.id, {onDelete: "cascade"}),
        subjectId: uuid("subject_id")
            .notNull()
            .references(() => subject.id, {onDelete: "restrict"}),
        assessment: text("assessment").notNull(),
        gradeId: uuid("grade_id")
            .notNull()
            .references(() => grades.id, {onDelete: "restrict"}),
        score: integer("score").notNull(),
        createdAt: timestamp("created_at").defaultNow().notNull(),
        updatedAt: timestamp("updated_at")
            .defaultNow()
            .$onUpdate(() => new Date())
            .notNull(),
    },
    (t) => ({
        uniqueStudentSubject: index("unique_student_student_subject_idx").on(
            t.studentId,
            t.subjectId,
            t.assessment
        ),
        studentGradeSubject: index("student_grade_org_subject_idx").on(
            t.organizationId,
            t.subjectId
        ),
        studentGradeStudentCreated: index("student_grade_student_created_idx").on(
            t.studentId,
            t.createdAt
        )
    }))