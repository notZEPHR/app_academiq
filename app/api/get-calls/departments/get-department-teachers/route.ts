import {apiAuthentication} from "@/lib/server/api-authentication";
import {NextResponse} from "next/server";
import {db} from "@/drizzle";
import {and, eq, sql} from "drizzle-orm";
import {department} from "@/drizzle/schema/department-schema";
import {teacher} from "@/drizzle/schema/teacher-schema";
import {user} from "@/drizzle/schema/auth-schema";

export const GET = async () => {
    const session = await apiAuthentication();
    const organizationId = session.session.activeOrganizationId

    if (!organizationId) {
        return NextResponse.json({success: false, error: "No active organization"}, {status: 400})
    }

    try {
        const res = await db
            .select({
                id: department.id,
                name: department.name,
                teachers: sql<{ name: string }[]>`COALESCE(JSON_AGG(JSON_BUILD_OBJECT('id',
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
                )`,
            })
            .from(department)
            .leftJoin(
                teacher,
                and(
                    eq(teacher.departmentId, department.id),
                    eq(teacher.organizationId, organizationId)
                )
            )
            .leftJoin(user, eq(user.id, teacher.userId))
            .where(eq(department.organizationId, organizationId))
            .groupBy(department.id)
            .orderBy(department.name)

        return NextResponse.json({success: true, res});
    } catch (error: any) {
        console.error(error)
        return NextResponse.json({success: false, error: error.message}, {status: 500});
    }
}
