import {date, pgTable, text, timestamp, uuid} from "drizzle-orm/pg-core";
import {teacher} from "@/drizzle/schema/teacher-schema";
import {organization} from "@/drizzle/schema/auth-schema";
import {classes} from "@/drizzle/schema/class-schema";
import {relations} from "drizzle-orm";
import {studentAttendance} from "@/drizzle/schema/student-attendance-schema";

export const attendanceSession = pgTable("attendance_session", {
    id: uuid().defaultRandom().primaryKey(),
    organizationId: text()
        .notNull()
        .references(() => organization.id, {onDelete: "cascade"}),
    classId: uuid()
        .notNull()
        .references(() => classes.id, {onDelete: "restrict"}),
    teacherId: uuid()
        .notNull()
        .references(() => teacher.id, {onDelete: "restrict"}),
    sessionDate: date("session_date").defaultNow().notNull(),
    createdAt: timestamp("created_at").defaultNow().notNull(),
    updatedAt: timestamp("updated_at")
        .defaultNow()
        .$onUpdate(() => new Date())
        .notNull(),
})

export const attendanceRelations = relations(attendanceSession, ({many, one}) => ({
    records: many(studentAttendance),
    class: one(classes, {
        fields: [attendanceSession.classId],
        references: [classes.id],
    }),
    teacher: one(teacher, {
        fields: [attendanceSession.teacherId],
        references: [teacher.id],
    })
}))