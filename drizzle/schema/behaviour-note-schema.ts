import {date, index, pgTable, text, timestamp, uuid} from "drizzle-orm/pg-core";
import {organization} from "@/drizzle/schema/auth-schema";
import {student} from "@/drizzle/schema/student-schema";
import {noteCategories, noteTypes} from "@/drizzle/enums";

export const behaviourNote = pgTable("behaviour_note", {
        id: uuid().defaultRandom().primaryKey(),
        organizationId: text("organization_id")
            .notNull()
            .references(() => organization.id, {onDelete: "cascade"}),
        studentId: uuid("student_id")
            .notNull()
            .references(() => student.id, {onDelete: "cascade"}),
        category: noteCategories().notNull(),
        date: date().notNull(),
        note: text().notNull(),
        type: noteTypes().notNull(),
        createdAt: timestamp("created_at").defaultNow().notNull(),
        updatedAt: timestamp("updated_at")
            .defaultNow()
            .$onUpdate(() => new Date())
            .notNull()
    },
    (t) => ({
        studentIdx: index("behaviour_note_student_idx").on(t.studentId),
        organizationIdx: index("behaviour_note_organization_idx").on(t.organizationId),
        studentDateIdx: index("behaviour_note_student_date_idx").on(t.studentId, t.date),
        orgTypeDateIdx: index("behaviour_note_org_type_date_idx").on(t.organizationId, t.type, t.date),
    }))