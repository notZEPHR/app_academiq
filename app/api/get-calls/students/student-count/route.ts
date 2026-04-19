import {db} from "@/drizzle";
import {eq, sql} from "drizzle-orm";
import {student} from "@/drizzle/schema/student-schema";
import {apiAuthentication} from "@/lib/server/api-authentication";
import {NextResponse} from "next/server";

export const GET = async () => {
    const {organizationId} = await apiAuthentication();

    const [res] = await db
        .select({count: sql<number>`count(*)`})
        .from(student)
        .where(eq(student.organizationId, organizationId))

    if (!res) {
        return NextResponse.json({success: false, error: "Error fetching student count"})
    }

    const count = Number(res.count ?? 0)

    return NextResponse.json({success: true, count})
}