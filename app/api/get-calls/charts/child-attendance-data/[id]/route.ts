import {db} from "@/drizzle";
import {and, eq, sql} from "drizzle-orm";
import {apiAuthentication} from "@/lib/server/api-authentication";
import {NextRequest, NextResponse} from "next/server";
import {attendanceSession} from "@/drizzle/schema/attendance-session-schema";
import {studentAttendance} from "@/drizzle/schema/student-attendance-schema";

export const GET = async (
    _req: NextRequest,
    {params}: { params: Promise<{ id: string }> }
) => {
    const {organizationId} = await apiAuthentication();

    const {id: studentId} = await params;


    if (!studentId) {
        return NextResponse.json({success: false, error: "No student ID found"}, {status: 400})
    }

    const name = sql`date_trunc
    ('month',
    ${attendanceSession.sessionDate}
    )`

    const year = new Date().getFullYear()

    const res = await db
        .select({
            name,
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
        })
        .from(studentAttendance)
        .innerJoin(attendanceSession, eq(studentAttendance.attendanceSessionId, attendanceSession.id))
        .where(
            and(
                eq(attendanceSession.organizationId, organizationId),
                eq(studentAttendance.studentId, studentId),
                sql`EXTRACT(YEAR FROM
                ${attendanceSession.sessionDate}
                )
                =
                ${year}`
            )
        )
        .groupBy(name)
        .orderBy(name)

    return NextResponse.json({success: true, res})
}