import {apiAuthentication} from "@/lib/server/api-authentication";
import {NextRequest, NextResponse} from "next/server";
import {db} from "@/drizzle";
import {and, eq, sql} from "drizzle-orm";
import {timetable} from "@/drizzle/schema/timetable-schema";
import {period} from "@/drizzle/schema/period-schema";
import {subject} from "@/drizzle/schema/subject-schema";
import {user} from "@/drizzle/schema/auth-schema";
import {teacher} from "@/drizzle/schema/teacher-schema";
import {teacherSubject} from "@/drizzle/schema/teacher-subject-schema";
import {guardian} from "@/drizzle/schema/guardian-schema";
import {guardianStudent} from "@/drizzle/schema/guardian-student-schema";
import {student} from "@/drizzle/schema/student-schema";

export const GET = async (
    req: NextRequest,
    {params}: { params: Promise<{ id: string }> }
) => {
    const {userId, role, organizationId} = await apiAuthentication();

    if (role !== "parent") {
        return NextResponse.json({success: false, error: "Unauthorized role"}, {status: 401})
    }
    const {id: studentId} = await params;
    if (!studentId) {
        return NextResponse.json({success: false, error: "No student ID found"}, {status: 400})
    }

    const {searchParams} = new URL(req.url);
    const classId = searchParams.get("classId")

    if (!classId) {
        return NextResponse.json({success: false, error: "No class ID found"})
    }

    const res = await db
        .select({
            id: timetable.id,
            periodId: period.id,
            day: timetable.day,
            startTime: period.startTime,
            endTime: period.endTime,
            position: period.position,
            subject: subject.name,
            subjectId: subject.id,
            teachers: sql<{
                id: string;
                name: string;
                image: string | null;
                hireDate: string;
            }[]>`
                COALESCE(
                    json_agg(
                        DISTINCT jsonb_build_object(
                            'id',
                ${teacher.id},
                'name',
                ${user.name},
                'image',
                ${user.image},
                'hireDate',
                ${teacher.hiredOn}
                )
                )
                FILTER
                (
                WHERE
                ${teacher.id}
                IS
                NOT
                NULL
                ),
                '[]'
                )
            `,
        })
        .from(timetable)
        .innerJoin(period, eq(timetable.periodId, period.id))
        .innerJoin(subject, eq(timetable.subjectId, subject.id))
        .innerJoin(guardianStudent, eq(guardianStudent.studentId, studentId))
        .innerJoin(guardian, eq(guardian.id, guardianStudent.guardianId))
        .innerJoin(student, eq(student.id, studentId))
        .leftJoin(teacherSubject, eq(subject.id, teacherSubject.subjectId))
        .leftJoin(teacher, eq(teacherSubject.teacherId, teacher.id))
        .leftJoin(user, eq(teacher.userId, user.id))
        .where(
            and(
                eq(timetable.organizationId, organizationId),
                eq(student.classId, classId),
                eq(timetable.classId, classId),
                eq(guardian.userId, userId)
            )
        )
        .groupBy(
            timetable.id,
            timetable.day,
            period.id,
            period.startTime,
            period.endTime,
            period.position,
            subject.name,
            subject.id
        )

    return NextResponse.json({success: true, res})
}