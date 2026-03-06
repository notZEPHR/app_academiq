import {index, pgTable, timestamp, unique, uuid} from "drizzle-orm/pg-core";
import {teacher} from "@/drizzle/schema/teacher-schema";
import {subject} from "@/drizzle/schema/subject-schema";

export const teacherSubject = pgTable("teacher_subject", {
        id: uuid().defaultRandom().primaryKey(),
        teacherId: uuid("teacher_id")
            .notNull()
            .references(() => teacher.id, {onDelete: "cascade"}),
        subjectId: uuid("subject_id",)
            .notNull()
            .references(() => subject.id, {onDelete: "cascade"}),
        createdAt: timestamp("created_at").defaultNow().notNull(),
        updatedAt: timestamp("updated_at")
            .defaultNow()
            .$onUpdate(() => new Date())
            .notNull(),
    },
    (t) => ({
        uniqueTeacherSubject: unique().on(t.teacherId, t.subjectId),
        teacherSubjectIdx: index("teacher_subject_idx").on(t.subjectId)
    }))