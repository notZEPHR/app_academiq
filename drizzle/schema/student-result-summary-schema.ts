import {index, integer, pgTable, timestamp, unique, uuid} from "drizzle-orm/pg-core";
import {student} from "@/drizzle/schema/student-schema";
import {result} from "@/drizzle/schema/result-schema";
import {classes} from "@/drizzle/schema/class-schema";
import {grades} from "@/drizzle/schema/grade-schema";

export const studentResultSummary = pgTable("student_result_summary", {
        id: uuid().defaultRandom().primaryKey(),
        resultId: uuid("result_id")
            .notNull()
            .references(() => result.id, {onDelete: "cascade"}),
        studentId: uuid("student_id")
            .notNull()
            .references(() => student.id, {onDelete: "cascade"}),
        classId: uuid("class_id")
            .notNull()
            .references(() => classes.id, {onDelete: "restrict"}),
        averageGradeId: uuid("average_grade_id")
            .notNull()
            .references(() => grades.id, {onDelete: "restrict"}),
        averageScore: integer("average_score").notNull(),
        classPosition: integer("class_position").notNull(),
        createdAt: timestamp("created_at").defaultNow().notNull(),
        updatedAt: timestamp("updated_at")
            .defaultNow()
            .$onUpdate(() => new Date())
            .notNull(),
    },
    (t) => ({
        uniqueStudentResultSummary: unique("unique_student_result_summary_idx").on(
            t.studentId,
            t.resultId,
        ),
        studentResultSummaryStudentCreated: index("student_result_summary_student_created_idx").on(
            t.studentId,
            t.createdAt
        )
    }))