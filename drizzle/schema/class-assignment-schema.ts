import {pgTable, timestamp, unique, uuid} from "drizzle-orm/pg-core";
import {assignment} from "@/drizzle/schema/assignment-schema";
import {classes} from "@/drizzle/schema/class-schema";
import {relations} from "drizzle-orm";

export const classAssignment = pgTable("class_assignment", {
        id: uuid().defaultRandom().primaryKey(),
        assignmentId: uuid("assignment_id")
            .notNull()
            .references(() => assignment.id, {onDelete: "cascade"}),
        classId: uuid("class_id")
            .notNull()
            .references(() => classes.id, {onDelete: "cascade"}),
        createdAt: timestamp("created_at").defaultNow().notNull(),
        updatedAt: timestamp("updated_at")
            .defaultNow()
            .$onUpdate(() => new Date())
            .notNull(),
    },
    (t) => ({
        classAssignUnique: unique("class_assign_unique").on(
            t.assignmentId,
            t.classId
        ),
    }))

export const classAssignmentRelations = relations(classAssignment, ({one}) => ({
    assignment: one(assignment, {
        fields: [classAssignment.assignmentId],
        references: [assignment.id]
    }),
    class: one(classes, {
        fields: [classAssignment.classId],
        references: [classes.id]
    })
}))