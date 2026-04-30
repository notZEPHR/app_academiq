import {db} from "@/drizzle";
import {and, eq, sql} from "drizzle-orm";
import {apiAuthentication} from "@/lib/server/api-authentication";
import {NextResponse} from "next/server";
import {attendanceSession} from "@/drizzle/schema/attendance-session-schema";
import {studentAttendance} from "@/drizzle/schema/student-attendance-schema";
import {teacherClass} from "@/drizzle/schema/teacher-class-schema";
import {teacher} from "@/drizzle/schema/teacher-schema";

export const GET = async () => {
    const {userId, organizationId} = await apiAuthentication();

    try {
        const [teacherRes] = await db
            .select({teacherId: teacher.id})
            .from(teacher)
            .where(
                and(
                    eq(teacher.organizationId, organizationId),
                    eq(teacher.userId, userId)
                )
            )

        if (!teacherRes) {
            return NextResponse.json({success: false, error: "Teacher not found"})
        }

        const teacherId = teacherRes.teacherId

        const res = await db
            .select({
                name: sql<string>`date_trunc
                ('month',
                ${attendanceSession.sessionDate}
                )`,
                attendance: sql<number>`
                    ROUND
                    (
                     100.0 * SUM(
                        CASE
                            WHEN
                    ${studentAttendance.status}
                    =
                    'present'
                    THEN
                    1
                    ELSE
                    0
                    END
                    ) /
                    NULLIF
                    (
                    COUNT
                    (
                    ${studentAttendance.id}
                    ),
                    0
                    )
                    ,
                    2
                    )
                `,
            })
            .from(attendanceSession)
            .innerJoin(
                studentAttendance,
                eq(studentAttendance.attendanceSessionId, attendanceSession.id)
            )
            .innerJoin(
                teacherClass,
                eq(teacherClass.classId, attendanceSession.classId)
            )
            .where(
                and(
                    eq(attendanceSession.organizationId, organizationId),
                    eq(teacherClass.teacherId, teacherId)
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
    } catch (error: any) {
        console.error(error)
        return NextResponse.json({success: false, error: "Failed to obtain data from the database"}, {status: 400})
    }
}