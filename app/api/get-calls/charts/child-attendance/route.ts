import {db} from "@/drizzle";
import {and, eq, sql} from "drizzle-orm";
import {apiAuthentication} from "@/lib/server/api-authentication";
import {NextRequest, NextResponse} from "next/server";
import {attendanceSession} from "@/drizzle/schema/attendance-session-schema";
import {studentAttendance} from "@/drizzle/schema/student-attendance-schema";

export const GET = async (req: NextRequest) => {
    const session = await apiAuthentication();
    const organizationId = session.session.activeOrganizationId

    if (!organizationId) {
        return NextResponse.json({success: false, error: "No active organization"}, {status: 400})
    }

    const studentId = req.headers.get("x-student-id")

    if (!studentId) {
        throw new Error("Student ID not found")
    }

    const res = await db
        .select({
            month: sql<string>`date_trunc
            ('month',
            ${attendanceSession.sessionDate}
            )`,
            count: sql<number>`count(*)`
        })
        .from(studentAttendance)
        .innerJoin(attendanceSession, eq(studentAttendance.attendanceSessionId, attendanceSession.id))
        .where(
            and(
                eq(studentAttendance.studentId, studentId),
                eq(studentAttendance.status, "present"),
            )
        )
        .groupBy(sql`date_trunc
        ('month',
        ${attendanceSession.sessionDate}
        )`)
        .orderBy(sql`date_trunc
        ('month',
        ${attendanceSession.sessionDate}
        )`)

    return NextResponse.json({success: true, res})
}