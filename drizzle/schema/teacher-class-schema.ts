import {boolean, index, pgTable, timestamp, unique, uniqueIndex, uuid} from "drizzle-orm/pg-core";
import {teacher} from "@/drizzle/schema/teacher-schema";
import {classes} from "@/drizzle/schema/class-schema";
import {sql} from "drizzle-orm";

export const teacherClass = pgTable("teacher_class", {
        id: uuid().defaultRandom().primaryKey(),
        teacherId: uuid()
            .notNull()
            .references(() => teacher.id, {onDelete: "cascade"}),
        classId: uuid()
            .notNull()
            .references(() => classes.id, {onDelete: "cascade"}),
        isClassHead: boolean().notNull(),
        createdAt: timestamp("created_at").defaultNow().notNull(),
        updatedAt: timestamp("updated_at")
            .defaultNow()
            .$onUpdate(() => new Date())
            .notNull(),
    },
    (t) => ({
        uniqueTeacherClass: unique().on(t.teacherId, t.classId),
        teacherClassIdx: index("teacher_class_idx").on(t.classId),
        uniquerTeacherPerClass: uniqueIndex("one_head_teacher_per_class")
            .on(t.classId)
            .where(sql`${t.isClassHead}
            = true`)
    }))