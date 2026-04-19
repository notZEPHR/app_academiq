import {db} from "@/drizzle";
import {apiAuthentication} from "@/lib/server/api-authentication";
import {NextRequest, NextResponse} from "next/server";
import {and, eq, sql} from "drizzle-orm";
import {studentAttendance} from "@/drizzle/schema/student-attendance-schema";
import {attendanceSession} from "@/drizzle/schema/attendance-session-schema";


export const GET = async (
    _req: NextRequest,
    {params}: { params: Promise<{ id: string }> }
) => {
    const {organizationId} = await apiAuthentication();

    const {id: studentId} = await params;

    if (!studentId) {
        throw new Error("Student ID not found")
    }

    const res = await db
        .select({
            id: studentAttendance.studentId,
            present: sql<number>`COUNT(*) FILTER (WHERE
            ${studentAttendance.status}
            =
            'present'
            )`,
            absent: sql<number>`COUNT(*) FILTER (WHERE
            ${studentAttendance.status}
            =
            'absent'
            )`,
            late: sql<number>`COUNT(*) FILTER (WHERE
            ${studentAttendance.status}
            =
            'late'
            )`,
            total: sql<number>`COUNT(*)`,
        })
        .from(studentAttendance)
        .innerJoin(attendanceSession, eq(studentAttendance.attendanceSessionId, attendanceSession.id))
        .where(
            and(
                eq(attendanceSession.organizationId, organizationId),
                eq(studentAttendance.studentId, studentId),
            )
        )
        .groupBy(studentAttendance.studentId)

    return NextResponse.json(res)
}