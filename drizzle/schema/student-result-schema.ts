import {index, integer, pgTable, timestamp, unique, uuid} from "drizzle-orm/pg-core";
import {student} from "@/drizzle/schema/student-schema";
import {result} from "@/drizzle/schema/result-schema";
import {subject} from "@/drizzle/schema/subject-schema";
import {classes} from "@/drizzle/schema/class-schema";
import {grades} from "@/drizzle/schema/grade-schema";

export const studentResult = pgTable("student_result", {
        id: uuid().defaultRandom().primaryKey(),
        resultId: uuid("result_id")
            .notNull()
            .references(() => result.id, {onDelete: "cascade"}),
        studentId: uuid("student_id")
            .notNull()
            .references(() => student.id, {onDelete: "cascade"}),
        subjectId: uuid("subject_id")
            .notNull()
            .references(() => subject.id, {onDelete: "restrict"}),
        classId: uuid("class_id")
            .notNull()
            .references(() => classes.id, {onDelete: "restrict"}),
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
        uniqueStudentResult: unique("unique_student_result_idx").on(
            t.studentId,
            t.resultId,
            t.subjectId,
        ),
        studentResultStudentCreated: index("student_result_student_created_idx").on(
            t.studentId,
            t.createdAt
        )
    }))