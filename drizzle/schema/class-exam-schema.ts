import {date, pgTable, time, timestamp, unique, uuid} from "drizzle-orm/pg-core";
import {classes} from "@/drizzle/schema/class-schema";
import {exam} from "@/drizzle/schema/exam-schema";
import {relations} from "drizzle-orm";

export const classExam = pgTable("class_exam", {
        id: uuid().defaultRandom().primaryKey(),
        classId: uuid("class_id")
            .notNull()
            .references(() => classes.id, {onDelete: "cascade"}),
        examId: uuid("exam_id")
            .notNull()
            .references(() => exam.id, {onDelete: "cascade"}),
        date: date().notNull(),
        startTime: time("start_time").notNull(),
        endTime: time("end_time").notNull(),
        createdAt: timestamp("created_at").defaultNow().notNull(),
        updatedAt: timestamp("updated_at")
            .defaultNow()
            .$onUpdate(() => new Date())
            .notNull(),
    },
    (t) => ({
        uniqueClassExam: unique("unique_class_exam").on(t.classId, t.examId)
    }))


export const classExamRelations = relations(classExam, ({one}) => ({
    exam: one(exam, {
        fields: [classExam.examId],
        references: [exam.id]
    }),
    class: one(classes, {
        fields: [classExam.classId],
        references: [classes.id]
    })
}))