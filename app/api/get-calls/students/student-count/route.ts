import {db} from "@/drizzle";
import {eq, sql} from "drizzle-orm";
import {student} from "@/drizzle/schema/student-schema";
import {apiAuthentication} from "@/lib/server/api-authentication";
import {NextResponse} from "next/server";

export const GET = async () => {
    const session = await apiAuthentication();
    const organizationId = session.session.activeOrganizationId

    if (!organizationId) {
        return NextResponse.json({success: false, error: "No active organization"}, {status: 400})
    }

    const res = await db
        .select({count: sql<number>`count(*)`})
        .from(student)
        .where(eq(student.organizationId, organizationId))

    const count = Number(res[0]?.count ?? 0)

    return NextResponse.json({success: true, count})
}