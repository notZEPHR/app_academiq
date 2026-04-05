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

export const GET = async (
    _req: NextRequest,
    {params}: { params: Promise<{ id: string }> }
) => {
    const session = await apiAuthentication();
    const organizationId = session.session.activeOrganizationId
    const userId = session.session.userId

    if (!organizationId) {
        return NextResponse.json({success: false, error: "No active organization"}, {status: 400})
    }

    if (!userId) {
        return NextResponse.json({success: false, error: "User not found"}, {status: 400})
    }

    const {id: classId} = await params;
    if (!classId) {
        return NextResponse.json({success: false, error: "No class ID found"}, {status: 400})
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
                    JSON_AGG(
                        DISTINCT JSONB_BUILD_OBJECT(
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
        .leftJoin(teacherSubject, eq(subject.id, teacherSubject.subjectId))
        .leftJoin(teacher, eq(teacherSubject.teacherId, teacher.id))
        .leftJoin(user, eq(teacher.userId, user.id))
        .where(
            and(
                eq(timetable.organizationId, organizationId),
                eq(timetable.classId, classId)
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