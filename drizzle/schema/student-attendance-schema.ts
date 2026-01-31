import {index, pgEnum, pgTable, timestamp, unique, uuid} from "drizzle-orm/pg-core";
import {student} from "@/drizzle/schema/student-schema";
import {attendanceSession} from "@/drizzle/schema/attendance-session-schema";

export const attendanceStatus = pgEnum("attendance_status", ["present", "absent", "late"])

export const studentAttendance = pgTable("student_attendance", {
        id: uuid().defaultRandom().primaryKey(),
        studentId: uuid()
            .notNull()
            .references(() => student.id, {onDelete: "restrict"}),
        attendanceSessionId: uuid()
            .notNull()
            .references(() => attendanceSession.id, {onDelete: "restrict"}),
        status: attendanceStatus().notNull(),
        createdAt: timestamp("created_at").defaultNow().notNull(),
        updatedAt: timestamp("updated_at")
            .defaultNow()
            .$onUpdate(() => new Date())
            .notNull(),
    },
    (t) => ({
        uniqueStudentPerSession: unique().on(t.attendanceSessionId, t.studentId),
        studentAttendanceSession: index("student_attendance_student_session").on(
            t.studentId,
            t.attendanceSessionId
        ),
        studentAttendanceSessionStatus: index("student_attendance_student_session_status_idx").on(
            t.studentId,
            t.status,
            t.attendanceSessionId
        )
    }))