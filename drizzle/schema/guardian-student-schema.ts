import {pgTable, text, uuid} from "drizzle-orm/pg-core";
import {guardian} from "@/drizzle/schema/guardian-schema";
import {student} from "@/drizzle/schema/student-schema";

export const parentStudent = pgTable("parent_student", {
    id: uuid().defaultRandom().primaryKey(),
    parentId: text("parent_id")
        .notNull()
        .references(() => guardian.id, {onDelete: "cascade"}),
    studentId: text("student_id")
        .notNull()
        .references(() => student.id, {onDelete: "cascade"}),
    relationship: text("relationship").notNull()
})