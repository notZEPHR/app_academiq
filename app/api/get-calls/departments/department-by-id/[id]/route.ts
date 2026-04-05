import {apiAuthentication} from "@/lib/server/api-authentication";
import {NextRequest, NextResponse} from "next/server";
import {db} from "@/drizzle";
import {and, eq, sql} from "drizzle-orm";
import {teacher} from "@/drizzle/schema/teacher-schema";
import {user} from "@/drizzle/schema/auth-schema";
import {department} from "@/drizzle/schema/department-schema";
import {departmentHead} from "@/drizzle/schema/department-head-schema";
import {alias} from "drizzle-orm/pg-core";
import {classes} from "@/drizzle/schema/class-schema";
import {subject} from "@/drizzle/schema/subject-schema";

export const GET = async (
    _req: NextRequest,
    {params}: { params: Promise<{ id: string }> }
) => {
    const session = await apiAuthentication();
    const organizationId = session.session.activeOrganizationId

    if (!organizationId) {
        return NextResponse.json({success: false, error: "No active organization"}, {status: 400})
    }

    const {id: departmentId} = await params;

    if (!departmentId) {
        return NextResponse.json({success: false, error: "Invalid department ID"}, {status: 400})
    }

    try {
        const headTeacher = alias(teacher, "headTeacher");
        const headUser = alias(user, "headUser");

        const res = await db
            .select({
                id: department.id,
                name: department.name,
                head: sql<{ id: string, name: string } | null>`CASE WHEN
                ${headTeacher.id}
                IS
                NOT
                NULL
                THEN
                jsonb_build_object
                (
                'id',
                ${headTeacher.id},
                'name',
                ${headUser.name}
                )
                ELSE
                NULL
                END
                `,
                classes: sql<string[]>`COALESCE((SELECT array_agg(DISTINCT jsonb_build_object(
                    'id', c.id,
                    'name', c.name
                )) FROM
                ${classes}
                c
                WHERE
                c
                .
                department_id
                =
                ${department.id}
                ),
                '{}'
                )`,
                teachers: sql<string[]>`COALESCE((SELECT array_agg(DISTINCT jsonb_build_object(
                    'id', t.id,
                    'name', u.name
                ))
                FROM
                ${teacher}
                t
                JOIN
                ${user}
                u
                ON
                t
                .
                user_id
                =
                u
                .
                id
                WHERE
                t
                .
                department_id
                =
                ${department.id}
                ),
                '{}'
                )`,
                subjects: sql<string[]>`COALESCE((SELECT array_agg(DISTINCT jsonb_build_object(
                    'id', s.id,
                    'name', s.name
                ))
                FROM
                ${subject}
                s
                WHERE
                s
                .
                department_id
                =
                ${department.id}
                ),
                '{}'
                )`,
            })
            .from(department)
            .leftJoin(departmentHead, eq(departmentHead.departmentId, department.id))
            .leftJoin(headTeacher, eq(headTeacher.id, departmentHead.teacherId))
            .leftJoin(headUser, eq(headUser.id, headTeacher.userId))
            .where(
                and(
                    eq(department.id, departmentId),
                    eq(department.organizationId, organizationId)
                )
            )
            .groupBy(department.id, department.name, headUser.name, headTeacher.id)

        return NextResponse.json({success: true, res}, {status: 200});
    } catch (error: any) {
        console.error(error)
        return NextResponse.json({success: false, error: error.message}, {status: 500});
    }
}