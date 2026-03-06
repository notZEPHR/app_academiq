import {pgTable, timestamp, unique, uuid} from "drizzle-orm/pg-core";
import {department} from "@/drizzle/schema/department-schema";
import {teacher} from "@/drizzle/schema/teacher-schema";

export const departmentHead = pgTable("department_head", {
        id: uuid().defaultRandom().primaryKey(),
        departmentId: uuid("department_id")
            .notNull()
            .references(() => department.id, {onDelete: "cascade"}),
        teacherId: uuid("teacher_id")
            .notNull()
            .references(() => teacher.id, {onDelete: "cascade"}),
        createdAt: timestamp("created_at").defaultNow().notNull(),
        updatedAt: timestamp("updated_at")
            .defaultNow()
            .$onUpdate(() => new Date())
            .notNull(),
    },
    (t) => ({
        departmentHead: unique("unique_department_head").on(t.departmentId),
        departmentHeadTeacher: unique("unique_department_head_teacher").on(t.teacherId)
    }))