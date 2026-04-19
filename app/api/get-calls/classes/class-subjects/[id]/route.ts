import {db} from "@/drizzle";
import {apiAuthentication} from "@/lib/server/api-authentication";
import {NextRequest, NextResponse} from "next/server";
import {user} from "@/drizzle/schema/auth-schema";
import {and, eq, sql} from "drizzle-orm";
import {teacher} from "@/drizzle/schema/teacher-schema";
import {subject} from "@/drizzle/schema/subject-schema";
import {classSubject} from "@/drizzle/schema/class-subject-schema";
import {teacherSubject} from "@/drizzle/schema/teacher-subject-schema";


export const GET = async (
    _req: NextRequest,
    {params}: { params: Promise<{ id: string }> }
) => {
    const {organizationId} = await apiAuthentication();

    const {id: classId} = await params;

    if (!classId) {
        return NextResponse.json({success: false, error: "Invalid student ID"}, {status: 400})
    }

    const res = await db
        .select({
            id: subject.id,
            name: subject.name,
            teachers: sql`
                COALESCE(
                    json_agg(
                        DISTINCT jsonb_build_object(
                            'id',
                ${teacher.id},
                'name',
                ${user.name}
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
        .from(subject)
        .innerJoin(classSubject, eq(subject.id, classSubject.subjectId))
        .innerJoin(teacherSubject, eq(teacherSubject.subjectId, subject.id))
        .innerJoin(teacher, eq(teacher.id, teacherSubject.teacherId))
        .innerJoin(user, eq(user.id, teacher.userId))
        .where(
            and(
                eq(classSubject.classId, classId),
                eq(subject.organizationId, organizationId),
                eq(teacher.organizationId, organizationId),
            )
        )
        .groupBy(subject.id, subject.name)

    return NextResponse.json(res)
}