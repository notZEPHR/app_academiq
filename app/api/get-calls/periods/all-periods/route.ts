import {apiAuthentication} from "@/lib/server/api-authentication";
import {NextResponse} from "next/server";
import {db} from "@/drizzle";
import {eq} from "drizzle-orm";
import {period} from "@/drizzle/schema/period-schema";

export const GET = async () => {
    const {organizationId} = await apiAuthentication();

    const res = await db
        .select({
            id: period.id,
            name: period.name,
            position: period.position,
            startTime: period.startTime,
            endTime: period.endTime,
        })
        .from(period)
        .where(eq(period.organizationId, organizationId))

    return NextResponse.json({success: true, res})
}