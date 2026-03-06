import {apiAuthentication} from "@/lib/server/api-authentication";
import {NextResponse} from "next/server";
import {db} from "@/drizzle";
import {and, eq, sql} from "drizzle-orm";
import {teacher} from "@/drizzle/schema/teacher-schema";
import {user} from "@/drizzle/schema/auth-schema";
import {department} from "@/drizzle/schema/department-schema";
import {subject} from "@/drizzle/schema/subject-schema";
import {teacherSubject} from "@/drizzle/schema/teacher-subject-schema";

export const GET = async () => {
    const session = await apiAuthentication();
    const organizationId = session.session.activeOrganizationId

    if (!organizationId) {
        return NextResponse.json({success: false, error: "No active organization"}, {status: 400})
    }

    try {
        const res = await db
            .select({
                id: teacher.id,
                name: user.name,
                email: user.email,
                department: department.name,
                status: teacher.status,
                subjects: sql<string[]>`COALESCE(array_agg(DISTINCT
                ${subject.name}
                )
                FILTER
                (
                WHERE
                ${subject.name}
                IS
                NOT
                NULL
                ),
                '{}'
                )`,
            })
            .from(teacher)
            .innerJoin(user, eq(user.id, teacher.userId))
            .innerJoin(department, eq(department.id, teacher.departmentId))
            .leftJoin(teacherSubject, eq(teacherSubject.teacherId, teacher.id))
            .leftJoin(
                subject,
                and(
                    eq(subject.id, teacherSubject.subjectId),
                    eq(subject.organizationId, organizationId)
                )
            )
            .where(eq(teacher.organizationId, organizationId))
            .groupBy(teacher.id, user.name, user.email, department.name, teacher.status)

        return NextResponse.json({success: true, res});
    } catch (error: any) {
        console.error(error)
        return NextResponse.json({success: false, error: error.message}, {status: 500});
    }
}
