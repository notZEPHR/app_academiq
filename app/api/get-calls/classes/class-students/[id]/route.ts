import {apiAuthentication} from "@/lib/server/api-authentication";
import {NextRequest, NextResponse} from "next/server";
import {db} from "@/drizzle";
import {and, eq, sql} from "drizzle-orm";
import {classes} from "@/drizzle/schema/class-schema";
import {student} from "@/drizzle/schema/student-schema";

export const GET = async (
    _req: NextRequest,
    {params}: { params: Promise<{ id: string }> }
) => {
    const session = await apiAuthentication();
    const organizationId = session.session.activeOrganizationId

    if (!organizationId) {
        return NextResponse.json({success: false, error: "No active organization"}, {status: 400})
    }

    const {id: classId} = await params;

    if (!classId) {
        return NextResponse.json({success: false, error: "Invalid class ID"}, {status: 400})
    }

    try {
        const res = await db
            .select({
                id: classes.id,
                name: classes.name,
                students: sql`COALESCE(json_agg
                (json_build_object(
                    'id',
                ${student.id},
                'name',
                ${student.name}
                )
                )
                FILTER
                (
                WHERE
                ${student.id}
                IS
                NOT
                NULL
                ),
                '[]'
                )`.as("students")
            })
            .from(classes)
            .leftJoin(student, eq(student.classId, classes.id))
            .where(
                and(
                    eq(classes.organizationId, organizationId),
                    eq(classes.id, classId)
                )
            )
            .groupBy(classes.id, classes.name)
        return NextResponse.json(res)
    } catch (error: any) {
        console.error(error)
        return NextResponse.json({error: error.message}, {status: 500})
    }
}