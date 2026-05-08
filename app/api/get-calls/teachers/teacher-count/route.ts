import {db} from "@/drizzle";
import {eq, sql} from "drizzle-orm";
import {teacher} from "@/drizzle/schema/teacher-schema";
import {apiAuthentication} from "@/lib/server/api-authentication";
import {NextResponse} from "next/server";

export const GET = async () => {
    const {organizationId} = await apiAuthentication();

    const res = await db
        .select({count: sql<number>`count(*)`})
        .from(teacher)
        .where(eq(teacher.organizationId, organizationId))

    const count = Number(res[0]?.count ?? 0)

    return NextResponse.json({success: true, count})
}