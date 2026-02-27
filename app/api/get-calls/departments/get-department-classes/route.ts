import {apiAuthentication} from "@/lib/server/api-authentication";
import {NextResponse} from "next/server";
import {db} from "@/drizzle";
import {and, eq, sql} from "drizzle-orm";
import {department} from "@/drizzle/schema/department-schema";
import {classes} from "@/drizzle/schema/class-schema";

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
                classes: sql<{ name: string }[]>`COALESCE(JSON_AGG(JSON_BUILD_OBJECT('id',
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
                )`,
            })
            .from(department)
            .leftJoin(
                classes,
                and(
                    eq(classes.departmentId, department.id),
                    eq(classes.organizationId, organizationId)
                )
            )
            .where(eq(department.organizationId, organizationId))
            .groupBy(department.id)
            .orderBy(department.name)

        return NextResponse.json({success: true, res});
    } catch (error: any) {
        console.error(error)
        return NextResponse.json({success: false, error: error.message}, {status: 500});
    }
}
