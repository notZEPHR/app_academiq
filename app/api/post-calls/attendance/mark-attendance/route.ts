import {apiAuthentication} from "@/lib/server/api-authentication";
import {NextResponse} from "next/server";
import {db} from "@/drizzle";
import {attendanceSession} from "@/drizzle/schema/attendance-session-schema";
import {AttendanceStatus} from "@/types/utils";
import {studentAttendance} from "@/drizzle/schema/student-attendance-schema";
import {behaviourNote} from "@/drizzle/schema/behaviour-note-schema";
import {recentActivity} from "@/drizzle/schema/recent-activities-schema";
import {classes} from "@/drizzle/schema/class-schema";
import {and, eq} from "drizzle-orm";

type Attendance = {
    studentId: string
    attendance: AttendanceStatus
    note: {
        type: "positive" | "neutral" | "warning"
        note: string
    } | null
}[]

export const POST = async (req: Request) => {
    const session = await apiAuthentication();
    const organizationId = session.session.activeOrganizationId

    if (!organizationId) {
        return NextResponse.json({success: false, error: "No active organization"}, {status: 400})
    }

    const body = await req.json()

    const {data} = body
    const {classId, attendanceData} = data

    if (!classId || !attendanceData) {
        return NextResponse.json({success: false, error: "ClassId and Attendance Data are required"})
    }

    const newAttendanceSession: Attendance = attendanceData

    if (!Array.isArray(newAttendanceSession) || newAttendanceSession.length === 0) {
        return NextResponse.json({success: false, error: "Attendance data cannot be empty"})
    }

    try {
        await db.transaction(async (tx) => {
            const [classRes] = await tx
                .select({name: classes.name})
                .from(classes)
                .where(
                    and(
                        eq(classes.organizationId, organizationId),
                        eq(classes.id, classId)
                    )
                )
            const className = classRes.name;
            if (!className) {
                throw new Error("Class not found")
            }

            type NewAttendance = typeof attendanceSession.$inferInsert
            const newAttendance: NewAttendance = {
                organizationId,
                classId,
                teacherId: "d827f0bf-d57c-46bc-a358-f5404938e591",
            }
            const [attendanceRes] = await tx
                .insert(attendanceSession)
                .values(newAttendance)
                .returning({id: attendanceSession.id})

            const attendanceSessionId = attendanceRes.id;
            if (!attendanceSessionId) {
                throw new Error("Failed to insert attendance session")
            }

            for (const {studentId, attendance, note} of newAttendanceSession) {
                type StudentAttendance = typeof studentAttendance.$inferInsert
                const newStudentAttendance: StudentAttendance = {
                    studentId,
                    attendanceSessionId,
                    status: attendance,
                }
                await tx
                    .insert(studentAttendance)
                    .values(newStudentAttendance)

                if (note) {
                    const date = new Date().toISOString()
                    const {type} = note
                    type AttendanceNote = typeof behaviourNote.$inferInsert
                    const newBehaviourNote: AttendanceNote = {
                        organizationId,
                        studentId,
                        category: "attendance",
                        date,
                        note: note.note,
                        type,
                    }

                    await tx
                        .insert(behaviourNote)
                        .values(newBehaviourNote)
                }
            }

            type Activity = typeof recentActivity.$inferInsert
            const newActivity: Activity = {
                organizationId,
                userId: session.session.userId,
                title: `Marked attendance for class ${className}`,
                type: "attendance.marked"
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
