import {db} from "@/drizzle";
import {eq, sql} from "drizzle-orm";
import {apiAuthentication} from "@/lib/server/api-authentication";
import {NextResponse} from "next/server";
import {attendanceSession} from "@/drizzle/schema/attendance-session-schema";

export const GET = async () => {
    const {organizationId} = await apiAuthentication();

    const res = await db
        .select({
            month: sql<string>`date_trunc
            ('month',
            ${attendanceSession.sessionDate}
            )`,
            count: sql<number>`count(*)`
        })
        .from(attendanceSession)
        .where(eq(attendanceSession.organizationId, organizationId))
        .groupBy(sql`date_trunc
        ('month',
        ${attendanceSession.sessionDate}
        )`)
        .orderBy(sql`date_trunc
        ('month',
        ${attendanceSession.sessionDate}
        )`)

    return NextResponse.json({success: true, res})
}