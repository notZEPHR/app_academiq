import {apiAuthentication} from "@/lib/server/api-authentication";
import {NextResponse} from "next/server";
import {db} from "@/drizzle";
import {AttendanceStatus} from "@/types/utils";
import {studentAttendance} from "@/drizzle/schema/student-attendance-schema";
import {behaviourNote} from "@/drizzle/schema/behaviour-note-schema";
import {recentActivity} from "@/drizzle/schema/recent-activities-schema";
import {and, eq} from "drizzle-orm";
import {student} from "@/drizzle/schema/student-schema";

type Attendance = {
    studentId: string
    attendance: AttendanceStatus
    note: {
        type: "positive" | "neutral" | "warning"
        note: string
    } | null
}[]

export const PATCH = async (req: Request) => {
    const session = await apiAuthentication();
    const organizationId = session.session.activeOrganizationId

    if (!organizationId) {
        return NextResponse.json({success: false, error: "No active organization"}, {status: 400})
    }

    const body = await req.json()

    const {data} = body
    const {classId, attendanceData, attendanceSessionId, sessionDate} = data

    if (!classId || !attendanceData || !attendanceSessionId || !sessionDate) {
        return NextResponse.json({
            success: false,
            error: "ClassId, Attendance Data, Session Date and Attendance SessionId are required"
        })
    }

    const newAttendanceSession: Attendance = attendanceData

    if (!Array.isArray(newAttendanceSession) || newAttendanceSession.length === 0) {
        return NextResponse.json({success: false, error: "Attendance data cannot be empty"})
    }

    const studentId = newAttendanceSession[0]?.studentId
    const attendance = newAttendanceSession[0]?.attendance
    const note = newAttendanceSession[0]?.note

    if (!studentId || !attendance) {
        return NextResponse.json({success: false, error: "StudentId and Attendance are required"})
    }

    try {
        await db.transaction(async (tx) => {
            const [studentRes] = await tx
                .select({name: student.name})
                .from(student)
                .where(
                    and(
                        eq(student.organizationId, organizationId),
                        eq(student.id, studentId)
                    )
                )
            if (!studentRes) {
                throw new Error("Student not found")
            }
            const studentName = studentRes.name;

            await tx
                .update(studentAttendance)
                .set({status: attendance})
                .where(
                    and(
                        eq(studentAttendance.studentId, studentId),
                        eq(studentAttendance.attendanceSessionId, attendanceSessionId),
                    )
                )

            if (note) {
                const [existingNote] = await tx
                    .select()
                    .from(behaviourNote)
                    .where(
                        and(
                            eq(behaviourNote.studentId, studentId),
                            eq(behaviourNote.organizationId, organizationId),
                            eq(behaviourNote.date, sessionDate),
                            eq(behaviourNote.category, "attendance")
                        )
                    )

                if (existingNote) {
                    await tx
                        .update(behaviourNote)
                        .set({note: note.note, type: note.type})
                        .where(eq(behaviourNote.id, existingNote.id))
                } else {
                    await tx
                        .insert(behaviourNote)
                        .values({
                            organizationId,
                            studentId,
                            category: "attendance",
                            date: sessionDate,
                            note: note.note,
                            type: note.type,
                        })
                }
            }

            type Activity = typeof recentActivity.$inferInsert
            const newActivity: Activity = {
                organizationId,
                userId: session.session.userId,
                title: `Updated attendance for student ${studentName}`,
                type: "student.attendance.updated"
            }
            await tx
                .insert(recentActivity)
                .values(newActivity)
        });

        return NextResponse.json({success: true, message: "DB updated successfully"});
    } catch (error: any) {
        console.error("Error updating DB:", error);
        return NextResponse.json({success: false, error: error.message || "Failed to update DB"}, {status: 500});
    }
}
