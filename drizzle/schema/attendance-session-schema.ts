import {date, index, pgTable, text, timestamp, unique, uuid} from "drizzle-orm/pg-core";
import {teacher} from "@/drizzle/schema/teacher-schema";
import {organization} from "@/drizzle/schema/auth-schema";
import {classes} from "@/drizzle/schema/class-schema";
import {relations} from "drizzle-orm";
import {studentAttendance} from "@/drizzle/schema/student-attendance-schema";

export const attendanceSession = pgTable("attendance_session", {
        id: uuid().defaultRandom().primaryKey(),
        organizationId: text("organization_id")
            .notNull()
            .references(() => organization.id, {onDelete: "cascade"}),
        classId: uuid("class_id")
            .notNull()
            .references(() => classes.id, {onDelete: "restrict"}),
        teacherId: uuid("teacher_id")
            .notNull()
            .references(() => teacher.id, {onDelete: "restrict"}),
        sessionDate: date("session_date").defaultNow().notNull(),
        createdAt: timestamp("created_at").defaultNow().notNull(),
        updatedAt: timestamp("updated_at")
            .defaultNow()
            .$onUpdate(() => new Date())
            .notNull(),
    },
    (t) => ({
        attendanceOrgSession: index("attendance_org_session_date_idx").on(
            t.organizationId,
            t.sessionDate
        ),
        attendanceTeacherDate: index("attendance_teacher_date_idx").on(
            t.teacherId,
            t.sessionDate
        ),
        uniqueAttendanceSessionDate: unique("unique_attendance_session_idx").on(
            t.classId,
            t.sessionDate
        )
    }))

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