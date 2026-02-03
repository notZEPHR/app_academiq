import {date, index, pgEnum, pgTable, text, timestamp, uuid} from "drizzle-orm/pg-core";
import {organization} from "@/drizzle/schema/auth-schema";
import {student} from "@/drizzle/schema/student-schema";

export const noteTypes = pgEnum("types", ["positive", "neutral", "warning"])

export const behaviourNote = pgTable("behaviour_note", {
        id: uuid().defaultRandom().primaryKey(),
        organizationId: text()
            .notNull()
            .references(() => organization.id, {onDelete: "cascade"}),
        studentId: uuid()
            .notNull()
            .references(() => student.id, {onDelete: "cascade"}),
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