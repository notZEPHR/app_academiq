import {pgTable, timestamp, unique, uuid} from "drizzle-orm/pg-core";
import {classes} from "@/drizzle/schema/class-schema";
import {subject} from "@/drizzle/schema/subject-schema";

export const classSubject = pgTable("class_subject", {
        id: uuid().defaultRandom().primaryKey(),
        classId: uuid("class_id")
            .notNull()
            .references(() => classes.id, {onDelete: "cascade"}),
        subjectId: uuid("subject_id")
            .notNull()
            .references(() => subject.id, {onDelete: "cascade"}),
        createdAt: timestamp("created_at").defaultNow().notNull(),
        updatedAt: timestamp("updated_at")
            .defaultNow()
            .$onUpdate(() => new Date())
            .notNull(),
    },
    (t) => ({
        uniqueClassSubject: unique("unique_class_subject").on(t.classId, t.subjectId)
    }))