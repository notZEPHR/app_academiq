import {apiAuthentication} from "@/lib/server/api-authentication";
import {NextRequest, NextResponse} from "next/server";
import {db} from "@/drizzle";
import {eq} from "drizzle-orm";
import {teacherClass} from "@/drizzle/schema/teacher-class-schema";
import {classes} from "@/drizzle/schema/class-schema";

export const GET = async (
    _req: NextRequest,
    {params}: { params: Promise<{ id: string }> }
) => {
    const session = await apiAuthentication();
    const organizationId = session.session.activeOrganizationId

    if (!organizationId) {
        return NextResponse.json({success: false, error: "No active organization"}, {status: 400})
    }

    const {id: teacherId} = await params;

    if (!teacherId) {
        return NextResponse.json({success: false, error: "Invalid teacher ID"}, {status: 400})
    }

    try {
        const res = await db
            .select({
                id: classes.id,
                name: classes.name,
            })
            .from(teacherClass)
            .innerJoin(classes, eq(classes.id, teacherClass.classId))
            .where(eq(teacherClass.teacherId, teacherId))
        return NextResponse.json(res)
    } catch (error: any) {
        console.error(error)
        return NextResponse.json({error: error.message}, {status: 500})
    }
}