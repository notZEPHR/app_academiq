import {db} from "@/drizzle";
import {apiAuthentication} from "@/lib/server/api-authentication";
import {NextRequest, NextResponse} from "next/server";
import {eq, sql} from "drizzle-orm";
import {studentAttendance} from "@/drizzle/schema/student-attendance-schema";


export const GET = async (
    _req: NextRequest,
    {params}: { params: Promise<{ id: string }> }
) => {
    const session = await apiAuthentication();
    const organizationId = session.session.activeOrganizationId

    if (!organizationId) {
        return NextResponse.json({success: false, error: "No active organization"}, {status: 400})
    }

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
        .where(eq(studentAttendance.studentId, studentId))
        .groupBy(studentAttendance.studentId)

    return NextResponse.json(res)
}