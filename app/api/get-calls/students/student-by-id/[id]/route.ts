import {db} from "@/drizzle";
import {student} from "@/drizzle/schema/student-schema";
import {apiAuthentication} from "@/lib/server/api-authentication";
import {NextRequest, NextResponse} from "next/server";
import {user} from "@/drizzle/schema/auth-schema";
import {classes} from "@/drizzle/schema/class-schema";
import {and, eq, sql} from "drizzle-orm";
import {teacherClass} from "@/drizzle/schema/teacher-class-schema";
import {teacher} from "@/drizzle/schema/teacher-schema";
import {studentGrade} from "@/drizzle/schema/student-grade-schema";
import {studentAttendance} from "@/drizzle/schema/student-attendance-schema";


export const GET = async (
    req: NextRequest,
    {params}: { params: Promise<{ id: string }> }
) => {
    const session = await apiAuthentication();
    const organizationId = session.session.activeOrganizationId

    if (!organizationId) {
        return NextResponse.json({success: false, error: "No active organization"}, {status: 400})
    }

    const {id: studentId} = await params

    if (!studentId) {
        return NextResponse.json({success: false, error: "Invalid student ID"}, {status: 400})
    }

    const result = await db.transaction(async (tx) => {
        const aggregates = await tx
            .select({
                studentId: student.id,
                averageGrade: sql<number>`
                    ROUND
                    (
    AVG(
                    ${studentGrade.score}
                    )
                    :
                    :
                    NUMERIC,
                    1
                    )
                `,
                attendanceRate: sql<number>`
                    ROUND
                    (
    (
      COUNT(
                    ${studentAttendance.id}
                    )
                    FILTER
                    (
                    WHERE
                    ${studentAttendance.status}
                    =
                    'present'
                    )
                    )
                    :
                    :
                    NUMERIC
                    /
                    NULLIF
                    (
                    COUNT
                    (
                    ${studentAttendance.id}
                    ),
                    0
                    )
                    *
                    100,
                    1
                    )
                `,
            })
            .from(student)
            .leftJoin(studentGrade, eq(studentGrade.studentId, student.id))
            .leftJoin(studentAttendance, eq(studentAttendance.studentId, student.id))
            .where(
                and(
                    eq(student.organizationId, organizationId),
                    eq(student.id, studentId)
                )
            )
            .groupBy(student.id)

        const aggregateMap = new Map(
            aggregates.map(a => [a.studentId, a])
        )

        const studentInfo = await tx
            .select({
                id: student.id,
                name: student.name,
                admissionNumber: student.admissionNumber,
                enrollmentDate: student.enrollmentDate,
                dateOfBirth: student.dateOfBirth,
                gender: student.gender,
                image: student.photo,
                status: student.status,
                classId: student.classId,
                class: classes.name,
                classTeacher: user.name,
            })
            .from(student)
            .innerJoin(classes, eq(classes.id, student.classId))
            .leftJoin(
                teacherClass,
                and(
                    eq(teacherClass.classId, student.classId),
                    eq(teacherClass.isClassHead, true)
                )
            )
            .leftJoin(teacher, eq(teacher.id, teacherClass.teacherId))
            .leftJoin(user, eq(user.id, teacher.userId))
            .where(
                and(
                    eq(student.organizationId, organizationId),
                    studentId ? eq(student.id, studentId) : sql`true`
                )
            )

        return studentInfo.map(s => ({
            ...s,
            averageGrade: aggregateMap.get(s.id)?.averageGrade ?? null,
            attendanceRate: aggregateMap.get(s.id)?.attendanceRate ?? null,
        }))
    })

    return NextResponse.json(result)
}