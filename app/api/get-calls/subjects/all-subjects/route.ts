import {apiAuthentication} from "@/lib/server/api-authentication";
import {NextResponse} from "next/server";
import {db} from "@/drizzle";
import {eq, sql} from "drizzle-orm";
import {subject} from "@/drizzle/schema/subject-schema";
import {department} from "@/drizzle/schema/department-schema";
import {classes} from "@/drizzle/schema/class-schema";
import {user} from "@/drizzle/schema/auth-schema";
import {classSubject} from "@/drizzle/schema/class-subject-schema";
import {teacher} from "@/drizzle/schema/teacher-schema";
import {teacherSubject} from "@/drizzle/schema/teacher-subject-schema";

export const GET = async () => {
    const session = await apiAuthentication();
    const organizationId = session.session.activeOrganizationId

    if (!organizationId) {
        return NextResponse.json({success: false, error: "No active organization"}, {status: 400})
    }

    const role = session.user.userRole

    if (!role) {
        return NextResponse.json({success: false, error: "User role not found"}, {status: 400})
    }

    const res = await db
        .select({
            id: subject.id,
            name: subject.name,
            department: sql<{ id: string, name: string }>`
                jsonb_build_object
                (
                    'id',
                ${department.id},
                'name',
                ${department.name}
                )
            `,
            classes: sql<{ id: string; name: string }[]>`
                COALESCE(
                    json_agg(
                        DISTINCT jsonb_build_object(
                            'id',
                ${classes.id},
                'name',
                ${classes.name}
                )
                )
                FILTER
                (
                WHERE
                ${classes.id}
                IS
                NOT
                NULL
                ),
                '[]'
                )
            `,
            teachers: sql<{ id: string, name: string }>`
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
        .innerJoin(department, eq(department.id, subject.departmentId))
        .leftJoin(classSubject, eq(classSubject.subjectId, subject.id))
        .leftJoin(classes, eq(classes.id, classSubject.classId))
        .leftJoin(teacherSubject, eq(teacherSubject.subjectId, subject.id))
        .leftJoin(teacher, eq(teacher.id, teacherSubject.teacherId))
        .leftJoin(user, eq(user.id, teacher.userId))
        .where(eq(subject.organizationId, organizationId))
        .groupBy(subject.id, department.id, department.name)

    return NextResponse.json({success: true, res})
}